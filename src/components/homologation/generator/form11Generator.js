
import PizZip from "pizzip";

const WORD_NS =
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

  const getChildren = (element, tagName) => {
  return Array.from(element.children).filter(
    (child) =>
      child.namespaceURI === WORD_NS &&
      child.localName === tagName
  )[0] || null;
};

const generateTable11 = async (formData, submissionId) => {
  try {
    // 1. Load the original official DOCX
    const templateUrl = `${process.env.PUBLIC_URL}/template/Table11.docx`;

    const response = await fetch(templateUrl);

    if (!response.ok) {
      throw new Error("Failed to load Table 11 official template");
    }

    const content = await response.arrayBuffer();
    const zip = new PizZip(content);

    // 2. Read the Word document XML
    const documentFile = zip.file("word/document.xml");

    if (!documentFile) {
      throw new Error("Word document XML not found");
    }

    const parser = new DOMParser();

    const xmlDocument = parser.parseFromString(
      documentFile.asText(),
      "application/xml"
    );

    if (xmlDocument.getElementsByTagName("parsererror").length) {
      throw new Error("Unable to parse Word document XML");
    }

    // 3. Get the first table
    const tables = xmlDocument.getElementsByTagNameNS(
      WORD_NS,
      "tbl"
    );

    const table = tables[0];

    if (!table) {
      throw new Error("Table 11 table not found");
    }

    const rows = Array.from(table.children).filter(
      (element) =>
        element.namespaceURI === WORD_NS &&
        element.localName === "tr"
    );

    // 4. Read manufacturer name from saved API data
    const manufacturerName =
      formData?.["md-1"]?.nameaddressmanufacture || "";

    const manufacturerValue = manufacturerName
      ? `M/s ${manufacturerName}`
      : "";

    console.log("T11 manufacturer value:", manufacturerValue);

    // 5. Find manufacturer row (first row, second cell)
    const manufacturerRow = rows[0];

    const cells = Array.from(manufacturerRow.children).filter(
      (element) =>
        element.namespaceURI === WORD_NS &&
        element.localName === "tc"
    );

    const manufacturerCell = cells[1];

    if (!manufacturerCell) {
      throw new Error("Manufacturer value cell not found");
    }

    // 6. Insert text into the existing blank cell
   // 6. Insert text into the existing blank cell
if (manufacturerValue) {
  let paragraph = manufacturerCell.getElementsByTagNameNS(
    WORD_NS,
    "p"
  )[0];

  if (!paragraph) {
    paragraph = xmlDocument.createElementNS(WORD_NS, "w:p");
    manufacturerCell.appendChild(paragraph);
  }

  const existingRuns = Array.from(paragraph.children).filter(
    (element) =>
      element.namespaceURI === WORD_NS &&
      element.localName === "r"
  );

  const firstRun = existingRuns[0];

  const runProperties = firstRun
    ? Array.from(firstRun.children).find(
        (element) =>
          element.namespaceURI === WORD_NS &&
          element.localName === "rPr"
      )
    : null;

  // Remove existing text runs.
  existingRuns.forEach((run) => paragraph.removeChild(run));

  const run = xmlDocument.createElementNS(WORD_NS, "w:r");

  const properties = runProperties
    ? runProperties.cloneNode(true)
    : xmlDocument.createElementNS(WORD_NS, "w:rPr");

  // Set Times New Roman.
  let fonts = getChildren(properties, "rFonts");

  if (!fonts) {
    fonts = xmlDocument.createElementNS(WORD_NS, "w:rFonts");
    properties.insertBefore(fonts, properties.firstChild);
  }

  fonts.setAttributeNS(WORD_NS, "w:ascii", "Times New Roman");
  fonts.setAttributeNS(WORD_NS, "w:hAnsi", "Times New Roman");
  fonts.setAttributeNS(WORD_NS, "w:eastAsia", "Times New Roman");
  fonts.setAttributeNS(WORD_NS, "w:cs", "Times New Roman");

  // Set font size to 14 pt (28 half-points).
  let size = getChildren(properties, "sz");

  if (!size) {
    size = xmlDocument.createElementNS(WORD_NS, "w:sz");
    properties.appendChild(size);
  }

  size.setAttributeNS(WORD_NS, "w:val", "28");

  let sizeComplex = getChildren(properties, "szCs");

  if (!sizeComplex) {
    sizeComplex = xmlDocument.createElementNS(WORD_NS, "w:szCs");
    properties.appendChild(sizeComplex);
  }

  sizeComplex.setAttributeNS(WORD_NS, "w:val", "28");

  run.appendChild(properties);

  const text = xmlDocument.createElementNS(WORD_NS, "w:t");

  text.setAttributeNS(
    "http://www.w3.org/XML/1998/namespace",
    "xml:space",
    "preserve"
  );

  text.textContent = manufacturerValue;

  run.appendChild(text);
  paragraph.appendChild(run);
}

    // 7. Replace only the document XML inside the original DOCX
    const serializer = new XMLSerializer();

    zip.file(
      "word/document.xml",
      serializer.serializeToString(xmlDocument)
    );

    // 8. Generate and download the populated DOCX
    const output = zip.generate({
      type: "blob",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const url = window.URL.createObjectURL(output);

    const link = document.createElement("a");
    link.href = url;
    link.download = `Table11-${submissionId}.docx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);

    console.log("Table 11 generated successfully");

  } catch (error) {
    console.error("Table 11 generation error:", error);
    throw error;
  }
};

export default generateTable11;
