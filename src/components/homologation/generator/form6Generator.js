import PizZip from "pizzip";

const WORD_NS =
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const XML_NS = "http://www.w3.org/XML/1998/namespace";

/* -------------------------------------------------------------------------- */
/*                               FIELD MATCHING                               */
/* -------------------------------------------------------------------------- */

const normalizeClause = (value) =>
  String(value || "")
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/[：:]$/, "");

const normalizeDescription = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[\r\n]+/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const isTable6Field = (field) => {
  const tables = field?.tables || [];

  // Allow fields without a table restriction.
  if (!tables.length) return true;

  return tables.some((table) => {
    const tableId = String(table)
      .toUpperCase()
      .replace(/\s+/g, "");

    return (
      tableId === "T6" ||
      tableId === "TABLE6" ||
      tableId.startsWith("T6-") ||
      tableId.startsWith("TABLE6-")
    );
  });
};

const getFieldClauses = (field) =>
  String(field?.clauseNumber || "")
    .split(",")
    .map(normalizeClause)
    .filter(Boolean);

const getFieldConfigsByClause = (fields, clause) => {
  const targetClause = normalizeClause(clause);

  return (fields || []).filter(
    (field) =>
      isTable6Field(field) &&
      getFieldClauses(field).includes(targetClause)
  );
};

/**
 * Compare the Word description with the backend field label/name.
 * This helps distinguish duplicate clauses such as E2.6.
 */
const getDescriptionMatchScore = (wordDescription, field) => {
  const wordText = normalizeDescription(wordDescription);

  const fieldText = normalizeDescription(
    field?.label || field?.description || field?.name || ""
  );

  if (!wordText || !fieldText) return 0;

  if (wordText === fieldText) return 1;

  if (
    wordText.includes(fieldText) ||
    fieldText.includes(wordText)
  ) {
    return 0.9;
  }

  const wordWords = new Set(wordText.split(" "));
  const fieldWords = new Set(fieldText.split(" "));

  const commonWords = [...wordWords].filter((word) =>
    fieldWords.has(word)
  );

  if (!commonWords.length) return 0;

  return (
    (2 * commonWords.length) /
    (wordWords.size + fieldWords.size)
  );
};

/**
 * Resolve one field configuration for a Word row.
 *
 * If multiple configurations have the same clause, use the description
 * to identify the correct field. If the match is ambiguous, skip the row
 * instead of writing an incorrect value.
 */
const getBestFieldConfig = (
  fields,
  clause,
  description
) => {
  const matches = getFieldConfigsByClause(fields, clause);

  if (!matches.length) {
    return null;
  }

  if (matches.length === 1) {
    return matches[0];
  }

  const rankedMatches = matches
    .map((field) => ({
      field,
      score: getDescriptionMatchScore(description, field),
    }))
    .sort((a, b) => b.score - a.score);

  const best = rankedMatches[0];
  const secondBest = rankedMatches[1];

  // Do not guess when descriptions cannot distinguish the fields.
  if (
    !best ||
    best.score < 0.2 ||
    (secondBest && best.score - secondBest.score < 0.05)
  ) {
    console.warn(
      `[FORM 6] Ambiguous field configuration for clause ${clause}`,
      matches.map((field) => ({
        name: field.name,
        subCategoryId: field.subCategoryId,
        label: field.label,
      }))
    );

    return null;
  }

  return best.field;
};

/* -------------------------------------------------------------------------- */
/*                               VALUE HANDLING                               */
/* -------------------------------------------------------------------------- */

const formatFieldValue = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "";
  }

  if (Array.isArray(value)) {
    return value
      .map(formatFieldValue)
      .filter(Boolean)
      .join(", ");
  }

  if (typeof value === "object") {
    if ("value" in value) {
      return formatFieldValue(value.value);
    }

    if ("label" in value) {
      return formatFieldValue(value.label);
    }

    return Object.entries(value)
      .filter(
        ([, item]) =>
          item !== null &&
          item !== undefined &&
          item !== ""
      )
      .map(
        ([key, item]) =>
          `${key}: ${formatFieldValue(item)}`
      )
      .join(", ");
  }

  return String(value);
};

const normalizeFormData = (formData) => {
  let data = formData;

  while (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    data.data &&
    typeof data.data === "object" &&
    !data["md-1"] &&
    !data["mpd-1"] &&
    !data["vbd-1"]
  ) {
    data = data.data;
  }

  return data || {};
};

const getConfiguredFieldValue = (data, fieldConfig) => {
  if (!fieldConfig) return undefined;

  const { subCategoryId, name } = fieldConfig;

  return (
    data?.[subCategoryId]?.[name] ??
    data?.[name]
  );
};

const applyDynamicAffixes = (value, fieldConfig) => {
  let text = formatFieldValue(value).trim();

  if (!text) return "";

  const prefix = String(fieldConfig?.prefix || "").trim();
  const suffix = String(fieldConfig?.suffix || "").trim();

  if (
    prefix &&
    !text.toLowerCase().startsWith(prefix.toLowerCase())
  ) {
    text = `${prefix} ${text}`;
  }

  if (
    suffix &&
    !text.toLowerCase().endsWith(suffix.toLowerCase())
  ) {
    text = `${text} ${suffix}`;
  }

  return text.trim();
};

/* -------------------------------------------------------------------------- */
/*                                WORD HELPERS                                */
/* -------------------------------------------------------------------------- */

const getChildren = (element, tagName) =>
  Array.from(element.children).filter(
    (child) =>
      child.namespaceURI === WORD_NS &&
      child.localName === tagName
  );

const getCellText = (cell) =>
  Array.from(
    cell.getElementsByTagNameNS(WORD_NS, "t")
  )
    .map((node) => node.textContent || "")
    .join(" ")
    .trim();

/**
 * Supports main clauses such as E1.0 and E 1.4,
 * as well as Annexure clauses such as 1.0 and a.
 */
const getRowClause = (row) => {
  const cells = getChildren(row, "tc");

  if (!cells.length) return "";

  const firstCellText = getCellText(cells[0]);

  const match = firstCellText.match(
    /^\s*([A-Z]\s*\d+(?:\.\d+)*|\d+(?:\.\d+)*|[A-D]\s*\.?)/i
  );

  return match ? normalizeClause(match[1]) : "";
};

const getRowDescription = (row) => {
  const cells = getChildren(row, "tc");

  if (cells.length < 2) return "";

  return getCellText(cells[1]);
};

/**
 * Replace text inside a Word cell while retaining its paragraph/run styling.
 */
const setCellText = (xmlDocument, cell, value) => {
  const textValue = formatFieldValue(value);

  if (!textValue) return;

  let paragraph = getChildren(cell, "p")[0];

  if (!paragraph) {
    paragraph = xmlDocument.createElementNS(
      WORD_NS,
      "w:p"
    );

    cell.appendChild(paragraph);
  }

  const existingRuns = getChildren(paragraph, "r");
  const firstRun = existingRuns[0];

  const runProperties = firstRun
    ? getChildren(firstRun, "rPr")[0]
    : null;

  existingRuns.forEach((run) =>
    paragraph.removeChild(run)
  );

  const newRun = xmlDocument.createElementNS(
    WORD_NS,
    "w:r"
  );

  const properties = runProperties
    ? runProperties.cloneNode(true)
    : xmlDocument.createElementNS(WORD_NS, "w:rPr");

  // Keep the same 14 pt dynamically populated font size as Form 2.
  let size = getChildren(properties, "sz")[0];

  if (!size) {
    size = xmlDocument.createElementNS(WORD_NS, "w:sz");
    properties.appendChild(size);
  }

  size.setAttributeNS(WORD_NS, "w:val", "28");

  let sizeComplex = getChildren(properties, "szCs")[0];

  if (!sizeComplex) {
    sizeComplex = xmlDocument.createElementNS(
      WORD_NS,
      "w:szCs"
    );

    properties.appendChild(sizeComplex);
  }

  sizeComplex.setAttributeNS(WORD_NS, "w:val", "28");

  newRun.appendChild(properties);

  const textNode = xmlDocument.createElementNS(
    WORD_NS,
    "w:t"
  );

  textNode.setAttributeNS(
    XML_NS,
    "xml:space",
    "preserve"
  );

  textNode.textContent = textValue;

  newRun.appendChild(textNode);
  paragraph.appendChild(newRun);
};

/* -------------------------------------------------------------------------- */
/*                       REMOVE FINAL BLANK PAGE                              */
/* -------------------------------------------------------------------------- */

const removeFinalBlankPage = (xmlDocument) => {
  const body = xmlDocument.getElementsByTagNameNS(
    WORD_NS,
    "body"
  )[0];

  if (!body) return;

  // Remove only empty paragraphs at the very end of the document.
  // Preserve the final section properties.
  let lastElement = body.lastElementChild;

  while (
    lastElement &&
    lastElement.namespaceURI === WORD_NS &&
    lastElement.localName === "p"
  ) {
    const hasText = lastElement.textContent.trim() !== "";

    const hasDrawing =
      lastElement.getElementsByTagNameNS(WORD_NS, "drawing").length > 0 ||
      lastElement.getElementsByTagNameNS(WORD_NS, "pict").length > 0;

    const hasPageBreak = Array.from(
      lastElement.getElementsByTagNameNS(WORD_NS, "br")
    ).some((br) => br.getAttributeNS(WORD_NS, "type") === "page");

    const paragraphProperties = getChildren(lastElement, "pPr")[0];

    const hasSectionProperties =
      paragraphProperties &&
      getChildren(paragraphProperties, "sectPr").length > 0;

    if (
      hasText ||
      hasDrawing ||
      hasPageBreak ||
      hasSectionProperties
    ) {
      break;
    }

    body.removeChild(lastElement);
    lastElement = body.lastElementChild;
  }
};


/* -------------------------------------------------------------------------- */
/*                             TABLE POPULATION                               */
/* -------------------------------------------------------------------------- */

/**
 * Populate one Word table using its clause number and description.
 */
const populateTable6Section = (
  xmlDocument,
  table,
  data,
  fields,
  sectionName
) => {
  const rows = getChildren(table, "tr");

  let populatedCount = 0;

  rows.forEach((row, rowIndex) => {
    const cells = getChildren(row, "tc");

    // A value cell is required after the clause and description cells.
    if (cells.length < 3) {
      return;
    }

    const clause = getRowClause(row);
    const description = getRowDescription(row);

    // Skip title rows, column headings and other non-field rows.
    if (!clause || !description) {
      return;
    }

    const fieldConfig = getBestFieldConfig(
      fields,
      clause,
      description
    );

    if (!fieldConfig) {
      return;
    }

    const rawValue = getConfiguredFieldValue(
      data,
      fieldConfig
    );

    if (
      rawValue === undefined ||
      rawValue === null ||
      rawValue === ""
    ) {
      return;
    }

    const finalValue = applyDynamicAffixes(
      rawValue,
      fieldConfig
    );

    if (!finalValue) return;

    // The last cell is the value cell.
    const targetCell = cells[cells.length - 1];

    setCellText(
      xmlDocument,
      targetCell,
      finalValue
    );

    populatedCount++;

    console.log(`[FORM 6] ${sectionName} - ${clause}`, {
      row: rowIndex,
      description,
      fieldName: fieldConfig.name,
      subCategoryId: fieldConfig.subCategoryId,
      rawValue,
      prefix: fieldConfig.prefix,
      suffix: fieldConfig.suffix,
      finalValue,
    });
  });

  console.log(
    `[FORM 6] ${sectionName}: ${populatedCount} fields populated`
  );
};

/* -------------------------------------------------------------------------- */
/*                              GENERATE TABLE 6                              */
/* -------------------------------------------------------------------------- */

const generateTable6 = async (
  formData,
  submissionId,
  fields = []
) => {
  try {
    if (!formData) {
      throw new Error("Table 6 form data is empty");
    }

    if (!Array.isArray(fields)) {
      throw new Error("Table 6 field configuration must be an array");
    }

    const data = normalizeFormData(formData);

    // Load the original official Table 6 DOCX.
    const templateUrl =
      `${process.env.PUBLIC_URL}/template/Table6.docx`;

    const response = await fetch(templateUrl);

    if (!response.ok) {
      throw new Error(
        `Failed to load Table 6 template: ${response.status}`
      );
    }

    const content = await response.arrayBuffer();
    const zip = new PizZip(content);

    const documentFile = zip.file("word/document.xml");

    if (!documentFile) {
      throw new Error("Word document XML not found");
    }

    const parser = new DOMParser();

    const xmlDocument = parser.parseFromString(
      documentFile.asText(),
      "application/xml"
    );

    if (
      xmlDocument.getElementsByTagName("parsererror").length
    ) {
      throw new Error("Unable to parse Table 6 Word document");
    }

    const tables = Array.from(
      xmlDocument.getElementsByTagNameNS(
        WORD_NS,
        "tbl"
      )
    );

    if (tables.length < 2) {
      throw new Error(
        `Expected main Table 6 and Annexure A tables. Found ${tables.length}`
      );
    }

    // Table 0: Part E - Electrical.
    populateTable6Section(
      xmlDocument,
      tables[0],
      data,
      fields,
      "Electrical"
    );

    // Table 1: Annexure A - VAS and Immobilizer.
    populateTable6Section(
      xmlDocument,
      tables[1],
      data,
      fields,
      "Annexure A"
    );

    // Serialize only document.xml; preserve all other template parts.

    // Table 1: Annexure A - VAS and Immobilizer.
populateTable6Section(
  xmlDocument,
  tables[1],
  data,
  fields,
  "Annexure A"
);

// Remove trailing empty paragraphs causing the final blank page.
removeFinalBlankPage(xmlDocument);

// Serialize only document.xml; preserve all other template parts.
    const serializer = new XMLSerializer();

    zip.file(
      "word/document.xml",
      serializer.serializeToString(xmlDocument)
    );

    const output = zip.generate({
      type: "blob",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const url = window.URL.createObjectURL(output);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Table6-${submissionId || "document"}.docx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);

    console.log(
      "[FORM 6] Official Table 6 generated successfully"
    );
  } catch (error) {
    console.error("[FORM 6] Generation error:", error);
    throw error;
  }
};

export default generateTable6;