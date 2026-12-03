
// import PizZip from "pizzip";
// import Papa from "papaparse";
// import { Center } from "@chakra-ui/react";

// const CSV_URL = `${process.env.PUBLIC_URL || ""}/template/Table2.csv`;

// const normalize = (value = "") =>
//   String(value).replace(/\s+/g, "").toLowerCase();

// const escapeXml = (value = "") =>
//   String(value)
//     // Remove XML-invalid control characters
//     .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;")
//     .replace(/'/g, "&apos;");


// const FIELD_KEY_MAP = {
//   // Manufacturer details: md-1
//   manufacturerNameAndAddress: ["md-1", "nameaddressmanufacture"],
//   manufacturerTelephoneNo: ["md-1", "telephoneno"],
//   manufacturerEmailAddress: ["md-1", "emailAddress"],
//   authorizedPersonNameAndContactDetails: ["md-1", "contactPerson"],
//   modelAndVariants: ["md-1", "nameOfModelAndVariants"],
//   baseFuelTypeAndBlendLevel: ["md-1", "baseFuelType"],

//   // Manufacturing plant details: mpd-1
//   plantsOfManufacture: ["mpd-1", "plantsOfManufacture"],
//   vehicleManufacturingPlantNameAndAddress: [
//     "mpd-1",
//     "vehicleManufacturingPlant",
//   ],
//   engineManufacturingPlantNameAndAddress: [
//     "mpd-1",
//     "engineManufacturingPlant",
//   ],
//   importerNameAndAddress: ["mpd-1", "importerNameAndAddress"],
//   importerTelephoneNo: ["mpd-1", "telephoneno"],
//   importerEmailAddress: ["mpd-1", "emailAddress"],
//   importerContactPerson: ["mpd-1", "contactPerson"],

//   // Vehicle details: vbd-1
//   vehicleType: ["vbd-1", "vehicleType"],
//   typeOfVehicle: ["vbd-1", "typeOfVehicle"],
//   vehicleUsage: ["vbd-1", "usage"],
//   vehicleControl: ["vbd-1", "control"],
//   vehicleDrive: ["vbd-1", "drive"],
//   cabType: ["vbd-1", "cabType"],
//   loadBody: ["vbd-1", "loadBody"],
//   vehicleCategoryAsPerIS14272_2011: ["vbd-1", "vehicleCategory"],
//   vehicleAvailableModes: ["vbd-1", "vehicleAvailableModes"],
//   vehicleDefaultMode: ["vbd-1", "vehicleDefaultMode"],

//   // Vehicle performance: vbd-1
//   maxRecommendedGradeabilityDegrees: [
//     "vbd-1",
//     "maximumRecommendedGradeability",
//   ],
//   maxDesignSpeedKmph: ["vbd-1", "maximumDesignSpeed"],
//   vehicleMaxSpeedUnladenKmph: ["vbd-1", "maximumSpeedUnladen"],
//   vehicleMaxSpeedLadenKmph: ["vbd-1", "maximumSpeedLaden"],
//   co2ReducingTechnologiesAvailable: [
//     "vbd-1",
//     "co2ReducingTechnologiesAvailable",
//   ],

//   // CO2 matrix
//   regenerativeBraking: ["vbd-1", "regenerativeBraking"],
//   startStopSystem: ["vbd-1", "startStopSystem"],
//   tyrePressureMonitoringSystem: [
//     "vbd-1",
//     "tyrePressureMonitoringSystem",
//   ],
//   sixOrMoreSpeedTransmission: [
//     "vbd-1",
//     "sixOrMoreSpeedTransmission",
//   ],
// anyOtherTechnology: ["vbd-1", "anyOtherTechnology"],
// anyOtherTechnologyDetails: ["vbd-1", "anyOtherTechnology"],
//   // Vehicle class
//   vehicleClass: ["vbd-1", "vehicleClass"],
// };

// const formatFieldValue = (value, fallback = "") => {
//   if (value === null || value === undefined || value === "") {
//     return String(fallback ?? "");
//   }

//   if (typeof value === "object") {
//     return JSON.stringify(value);
//   }

//   return String(value);
// };

// const getFieldValue = (data, key, fallback = "") => {
//   if (!data || !key) {
//     return String(fallback ?? "");
//   }

//   // 1. Check explicit subcategory mapping.
//   const mappedField = FIELD_KEY_MAP[key];

//   if (mappedField) {
//     const [subCategoryId, fieldName] = mappedField;
//     const value = data?.[subCategoryId]?.[fieldName];

//     if (value !== undefined && value !== null && value !== "") {
//       return formatFieldValue(value, fallback);
//     }
//   }

//   // 2. Check direct top-level value.
//   const directValue = data[key];

//   if (
//     directValue !== undefined &&
//     directValue !== null &&
//     directValue !== ""
//   ) {
//     return formatFieldValue(directValue, fallback);
//   }

//   // 3. Search other subcategory objects.
//   // Exclude metadata such as _clauseNumbers.
//   for (const [subCategoryId, subCategoryData] of Object.entries(data)) {
//     if (
//       subCategoryId.startsWith("_") ||
//       !subCategoryData ||
//       typeof subCategoryData !== "object" ||
//       Array.isArray(subCategoryData)
//     ) {
//       continue;
//     }

//     const value = subCategoryData[key];

//     if (value !== undefined && value !== null && value !== "") {
//       return formatFieldValue(value, fallback);
//     }
//   }

//   return String(fallback ?? "");
// };




// const getVariantValue = (data, key, variant, fallback = "") => {
//   const mappedField = FIELD_KEY_MAP[key];

//   if (!mappedField) {
//     console.warn("[FORM 2] Missing FIELD_KEY_MAP entry:", key);
//     return String(fallback ?? "");
//   }

//   const [subCategoryId, fieldName] = mappedField;

//   // Actual API response structure passed to generateForm2().
//   const root =
//     data?.data?.data ??
//     data?.data ??
//     data;

//   const vehicleData = root?.[subCategoryId] ?? {};

//   // Read flattened values saved by the backend.
//   const flattenedKey = `${fieldName}_${variant}`;
//   const value = vehicleData[flattenedKey];

//   if (value !== undefined && value !== null && value !== "") {
//     return formatFieldValue(value, fallback);
//   }

//   // Support nested variant values as a fallback.
//   const nestedValue = vehicleData?.[variant]?.[fieldName];

//   if (
//     nestedValue !== undefined &&
//     nestedValue !== null &&
//     nestedValue !== ""
//   ) {
//     return formatFieldValue(nestedValue, fallback);
//   }

//   // Base column can also use the original field value.
//   if (variant === "base") {
//     const baseValue = vehicleData[fieldName];

//     if (
//       baseValue !== undefined &&
//       baseValue !== null &&
//       baseValue !== ""
//     ) {
//       return formatFieldValue(baseValue, fallback);
//     }
//   }

//   console.warn("[FORM 2] Matrix value not found:", {
//     key,
//     fieldName,
//     variant,
//     flattenedKey,
//     vehicleData,
//   });

//   return String(fallback ?? "");
// };





// // --------------------------------------------------
// // MAIN HEADING
// // --------------------------------------------------

// const createMainHeading = (value, fontSize = 20) => `
//   <w:p>
//     <w:pPr>
//       <w:jc w:val="center"/>
//       <w:spacing w:before="60" w:after="60"/>
//     </w:pPr>

//     <w:r>
//       <w:rPr>
//   <w:rFonts
//     w:ascii="Times New Roman"
//     w:hAnsi="Times New Roman"
//     w:eastAsia="Times New Roman"
//     w:cs="Times New Roman"/>
//   <w:b/>
//   <w:sz w:val="24"/>
//   <w:szCs w:val="24"/>
// </w:rPr>

//       <w:t xml:space="preserve">${escapeXml(value)}</w:t>
//     </w:r>
//   </w:p>
// `;

// const createMainHeadings = () => `
//   ${createMainHeading(
//     "Table 2 of AIS-007 (Revision 5)",
//     24
//   )}
// `;



// const createCell = (
//   value,
//   {
//     bold = false,
//     width = 2400,
//     align = "left",
//     gridSpan = 1,
//   } = {}
// ) => `
//   <w:tc>

// <w:tcPr>
//   <w:tcW w:w="${width}" w:type="dxa"/>
//   ${gridSpan > 1 ? `<w:gridSpan w:val="${gridSpan}"/>` : ""}

//   <w:tcMar>
//   <w:top w:w="40" w:type="dxa"/>
//   <w:bottom w:w="40" w:type="dxa"/>
//   <w:left w:w="100" w:type="dxa"/>
//   <w:right w:w="60" w:type="dxa"/>
// </w:tcMar>

//   <w:vAlign w:val="center"/>
// </w:tcPr>


//     <w:p>
//       <w:pPr>
//         <w:jc w:val="${align}"/>
//         <w:spacing
//   w:before="0"
//   w:after="0"
//   w:line="220"
//   w:lineRule="auto"/>
//       </w:pPr>

//       <w:r>
//         <w:rPr>
//   <w:rFonts
//     w:ascii="Times New Roman"
//     w:hAnsi="Times New Roman"
//     w:eastAsia="Times New Roman"
//     w:cs="Times New Roman"/>
//   ${bold ? "<w:b/>" : ""}
//   <w:sz w:val="24"/>
//   <w:szCs w:val="24"/>
// </w:rPr>

//         <w:t xml:space="preserve">${escapeXml(value ?? "")}</w:t>
//       </w:r>
//     </w:p>
//   </w:tc>
// `;

// // --------------------------------------------------
// // SUBHEADING ROW
// // --------------------------------------------------

// const createSubheadingRow = (
//   value,
//   columnCount,
//   totalWidth = 9600
// ) => `
//   <w:tr>
//     <w:tc>
//       <w:tcPr>
//        <w:tcW w:w="${totalWidth}" w:type="dxa"/>
// <w:gridSpan w:val="${columnCount}"/>
// <w:tcBorders>
//   <w:top w:val="single" w:sz="6" w:color="000000"/>
//   <w:left w:val="single" w:sz="6" w:color="000000"/>
//   <w:bottom w:val="single" w:sz="6" w:color="000000"/>
//   <w:right w:val="single" w:sz="6" w:color="000000"/>
// </w:tcBorders>
// <w:vAlign w:val="center"/>
//       </w:tcPr>

//       <w:p>
//         <w:pPr>
//           <w:jc w:val="center"/>
//           <w:spacing w:before="100" w:after="100"/>
//         </w:pPr>

//         <w:r>
//           <w:rPr>
//             <w:b/>
//             <w:sz w:val="20"/>
//             <w:szCs w:val="20"/>
//           </w:rPr>

//           <w:t xml:space="preserve">${escapeXml(value)}</w:t>
//         </w:r>
//       </w:p>
//     </w:tc>
//   </w:tr>
// `;



// const createTechnicalHeadingRow = (
//   columnCount,
//   totalWidth = 9600
// ) => `
//   <w:tr>
//     <w:tc>
//       <w:tcPr>
//         <w:tcW w:w="${totalWidth}" w:type="dxa"/>
//         <w:gridSpan w:val="${columnCount}"/>
//         <w:tcBorders>
//           <w:top w:val="single" w:sz="6" w:color="000000"/>
//           <w:left w:val="single" w:sz="6" w:color="000000"/>
//           <w:bottom w:val="single" w:sz="6" w:color="000000"/>
//           <w:right w:val="single" w:sz="6" w:color="000000"/>
//         </w:tcBorders>
//         <w:vAlign w:val="center"/>

//       </w:tcPr>

//       <w:p>
//         <w:pPr>
//           <w:jc w:val="center"/>
//           <w:spacing w:before="100" w:after="60"/>
//         </w:pPr>
//         <w:r>
//           <w:rPr>
//             <w:b/>
//             <w:sz w:val="20"/>
//             <w:szCs w:val="20"/>
//           </w:rPr>
//           <w:t>TECHNICAL SPECIFICATION – M &amp; N CATEGORY OF VEHICLES</w:t>
//         </w:r>
//       </w:p>

//       <w:p>
//         <w:pPr>
//           <w:jc w:val="center"/>
//           <w:spacing w:before="60" w:after="100"/>
//         </w:pPr>
//         <w:r>
//           <w:rPr>
//             <w:b/>
//             <w:sz w:val="20"/>
//             <w:szCs w:val="20"/>
//           </w:rPr>
//           <w:t>(FOUR WHEELERS AND ABOVE): PART A – GENERAL</w:t>
//         </w:r>
//       </w:p>
//     </w:tc>
//   </w:tr>
// `;

// // --------------------------------------------------
// // BOLD FORMATTING RULES
// // --------------------------------------------------

// const getRowBoldConfig = (clause) => {
//   const clauseValue = String(clause || "").trim().toUpperCase();

//   // Entire clause and description should be bold.
//   const fullBoldRows = [
//     "A1.0",
//     "A2.0",
//     "A3.0",
//     "A4.0",
//   ];

//   if (fullBoldRows.includes(clauseValue)) {
//     return [true, true, false];
//   }

//   // Only the description should be bold.
//   if (clauseValue === "A1.7") {
//     return [false, true, false];
//   }

//   // Only the clause number should be bold.
//   if (clauseValue === "A3.3") {
//     return [true, false, false];
//   }

//   return [false, false, false];
// };

// // --------------------------------------------------
// // CREATE WORD TABLE
// // --------------------------------------------------



// const createTable = (
//   headers,
//   rows,
//   {
//     subheading = "",
//     showHeader = true,
//     includeTechnicalHeading = false,
//      tableIndent = 0,
//   } = {}
// ) => {
//   if (!Array.isArray(rows) || rows.length === 0) {
//     console.warn("No rows available for table:", headers);
//     return "";
//   }

//   const columnWidths =
//   headers.length === 3
//     ? [1600, 4400, 3600]
//     : headers.length === 4
//   ? [1600, 2400, 2000, 3600]
//       : headers.map(() => Math.floor(9600 / headers.length));

//   const subheadingRow = subheading
//     ? createSubheadingRow(subheading, headers.length)
//     : "";

//     const technicalHeadingRow = includeTechnicalHeading
//   ? createTechnicalHeadingRow(headers.length)
//   : "";

//   // Display column headings only when showHeader is true.
//   const headerRow = showHeader
//     ? `
//       <w:tr>
//         ${headers
//           .map((header, index) =>
//             createCell(header, {
//               bold: true,
//               width: columnWidths[index],
//               align: "center",
//             })
//           )
//           .join("")}
//       </w:tr>
//     `
//     : "";

// const bodyRows = rows
//   .map((row) => {
//     const values = Array.isArray(row)
//       ? row
//       : Array.isArray(row.values)
//         ? row.values
//         : [];

//     const boldConfig = Array.isArray(row)
//       ? []
//       : row.bold || [];

//     const customWidths = Array.isArray(row)
//       ? []
//       : row.columnWidths || [];

//     const gridSpans = Array.isArray(row)
//       ? []
//       : row.gridSpans || [];

//     if (!values.length) return "";

//     return `
//   <w:tr>
//     <w:trPr>
//       <w:cantSplit/>
//     </w:trPr>

//     ${values
//           .map((value, index) =>
//             createCell(value, {
//               width: customWidths[index] || columnWidths[index],
//               gridSpan: gridSpans[index] || 1,
//               bold: Array.isArray(boldConfig)
//                 ? Boolean(boldConfig[index])
//                 : Boolean(boldConfig),
//             })
//           )
//           .join("")}
//       </w:tr>
//     `;
//   })
//   .join("");

//   const grid = columnWidths
//     .map((width) => `<w:gridCol w:w="${width}"/>`)
//     .join("");

//   return `
//     <w:tbl>

// <w:tblPr>
//   <w:tblW w:w="9600" w:type="dxa"/>
// <w:jc w:val="center"/>
// <w:tblInd w:w="${tableIndent}" w:type="dxa"/>

//   <w:tblBorders>
//     <w:top w:val="single" w:sz="6" w:color="000000"/>
//     <w:left w:val="single" w:sz="6" w:color="000000"/>
//     <w:bottom w:val="single" w:sz="6" w:color="000000"/>
//     <w:right w:val="single" w:sz="6" w:color="000000"/>
//     <w:insideH w:val="single" w:sz="4" w:color="000000"/>
//     <w:insideV w:val="single" w:sz="4" w:color="000000"/>
//   </w:tblBorders>
//   <w:tblLayout w:type="fixed"/>
// </w:tblPr>


//       <w:tblGrid>
//         ${grid}
//       </w:tblGrid>

//      ${technicalHeadingRow}
// ${subheadingRow}
// ${headerRow}
// ${bodyRows}
//     </w:tbl>
//   `;
// };



// const createFooterCell = (
//   value = "",
//   {
//     width = 3200,
//     align = "left",
//     bold = true,
//   } = {}
// ) => {
//   const lines = Array.isArray(value) ? value : [value];

//   return `
//     <w:tc>
//      <w:tcPr>
//   <w:tcW w:w="${width}" w:type="dxa"/>

//   <w:tcBorders>
//     <w:bottom w:val="single" w:sz="8" w:color="FF0000"/>
//   </w:tcBorders>

//  <w:tcMar>
//   <w:top w:w="40" w:type="dxa"/>
//   <w:bottom w:w="40" w:type="dxa"/>
//   <w:left w:w="100" w:type="dxa"/>
//   <w:right w:w="60" w:type="dxa"/>
// </w:tcMar>

//   <w:vAlign w:val="center"/>
// </w:tcPr>

//       ${lines.map((line) => `
//         <w:p>
//           <w:pPr>
//             <w:jc w:val="${align}"/>
//             <w:spacing w:before="40" w:after="40"/>
//           </w:pPr>

//           <w:r>
//             <w:rPr>
//               ${bold ? "<w:b/>" : ""}
//               <w:color w:val="FF0000"/>
//               <w:sz w:val="24"/>
//               <w:szCs w:val="24"/>
//             </w:rPr>

//             <w:t xml:space="preserve">${escapeXml(line)}</w:t>
//           </w:r>
//         </w:p>
//       `).join("")}
//     </w:tc>
//   `;
// };

// const createFooterRow = (values, options = {}) => `
//  <w:tr>
//     <w:trPr>
//       <w:cantSplit/>
//     </w:trPr>

//     ${values
//       .map((value, index) =>
//         createFooterCell(value, {
//           width: options.widths?.[index] || 3200,
//           align: options.alignments?.[index] || "center",
//           bold: options.bold?.[index] ?? true,
//         })
//       )
//       .join("")}
//   </w:tr>
// `;

// // --------------------------------------------------
// // FOOTER SECTION - INSERTED INTO DOCUMENT BODY
// // --------------------------------------------------

// const createFooterSection = () => `
//   <w:p>
//     <w:pPr>
//       <w:spacing w:before="180" w:after="0"/>
//     </w:pPr>
//   </w:p>

//   <w:tbl>
//    <w:tblPr>
//   <w:tblW w:w="9600" w:type="dxa"/>
//   <w:jc w:val="center"/>
//   <w:tblInd w:w="0" w:type="dxa"/>

//   <w:tblBorders>
//     <w:top w:val="single" w:sz="6" w:color="FF0000"/>
//     <w:left w:val="single" w:sz="6" w:color="FF0000"/>
//     <w:bottom w:val="single" w:sz="6" w:color="FF0000"/>
//     <w:right w:val="single" w:sz="6" w:color="FF0000"/>
//     <w:insideV w:val="single" w:sz="6" w:color="FF0000"/>
//     <w:insideH w:val="single" w:sz="6" w:color="FF0000"/>
//   </w:tblBorders>

//   <w:tblLayout w:type="fixed"/>
// </w:tblPr>

//     <w:tblGrid>
//       <w:gridCol w:w="3200"/>
//       <w:gridCol w:w="3200"/>
//       <w:gridCol w:w="3200"/>
//     </w:tblGrid>

//     <!-- Row 1 -->
//     ${createFooterRow(
//       [
//         "Manufacturer",
//         "Sheet No :",
//         "Test Agency :",
//       ],
//       {
//         bold: [false, true, true],
//       }
//     )}

//     <!-- Row 2 -->
//     ${createFooterRow(
//       [
//         "",
//         "Document No:",
//         "",
//       ]
//     )}

//    <!-- Row 3: Name and Designation on separate lines -->
// ${createFooterRow(
//   [
//     ["Name:", "Designation:"],
//     ["Date:"],
//     ["Name:", "Designation:"],
//   ],
//   {
//     widths: [3200, 3200, 3200],
//     bold: [true, true, true],
//   }
// )}


//   </w:tbl>

//   <!-- Page number -->
//   <w:p>
//     <w:pPr>
//       <w:jc w:val="right"/>
//       <w:spacing w:before="0" w:after="0"/>
//     </w:pPr>

//     <w:r>
//      <w:rPr>
//   <w:rFonts
//     w:ascii="Times New Roman"
//     w:hAnsi="Times New Roman"
//     w:eastAsia="Times New Roman"
//     w:cs="Times New Roman"/>
//   <w:b/>
//   <w:color w:val="808080"/>
//   <w:sz w:val="20"/>
//   <w:szCs w:val="20"/>
// </w:rPr>
//       <w:t>Page</w:t>
//     </w:r>

//     <w:r>
//       <w:rPr>
//         <w:b/>
//         <w:color w:val="FF0000"/>
//         <w:sz w:val="20"/>
//       </w:rPr>
//       <w:t xml:space="preserve"> | </w:t>
//     </w:r>

//     <w:fldSimple w:instr="PAGE">
//       <w:r>
//         <w:rPr>
//           <w:b/>
//           <w:color w:val="FF0000"/>
//           <w:sz w:val="20"/>
//         </w:rPr>
//         <w:t>1</w:t>
//       </w:r>
//     </w:fldSimple>
//   </w:p>
// `;

// // --------------------------------------------------
// // PAGE BREAK
// // --------------------------------------------------

// const createPageBreak = () => `
//   <w:p>
//     <w:r>
//       <w:br w:type="page"/>
//     </w:r>
//   </w:p>
// `;

// // --------------------------------------------------
// // COMPLETE DOCUMENT XML
// // --------------------------------------------------

// const createDocumentXml = (bodyContent) => `
// <?xml version="1.0" encoding="UTF-8" standalone="yes"?>

// <w:document
//   xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
//   xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">

//   <w:body>

//     ${bodyContent}

//     <w:sectPr>
//       <w:pgSz
//         w:w="11906"
//         w:h="16838"/>

//       <w:pgMar
//         w:top="720"
//         w:right="720"
//         w:bottom="720"
//         w:left="720"
//         w:header="360"
//         w:footer="360"
//         w:gutter="0"/>
//     </w:sectPr>

//   </w:body>
// </w:document>
// `.trim();

// // --------------------------------------------------
// // FIND CAB TYPE ROW
// // --------------------------------------------------

// const isCabTypeRow = (row) => {
//   const searchableText = normalize(
//     `${row.clause} ${row.description} ${row.key}`
//   );

//   return searchableText.includes("cabtype");
// };
// const isVehicleClassRow = (row) => {
//   const searchableText = normalize(
//     `${row.clause} ${row.description} ${row.key}`
//   );

//   return searchableText.includes("vehicleclass");
// };
// const isCO2HeadingRow = (row) =>
//   normalize(row.description).includes(
//     normalize(
//       "CO2 Reducing technologies Available (Yes / No) for M1 & N category of vehicle (ICE and Battery-Operated Vehicles)"
//     )
//   );

// // --------------------------------------------------
// // GENERATE FORM 2
// // --------------------------------------------------

// const generateForm2 = async (
//   form2Data,
//   requestNumber = "BUS"
// ) => {
//   try {
//     // 1. FETCH CSV

//     const csvResponse = await fetch(CSV_URL);

//     if (!csvResponse.ok) {
//       throw new Error(`CSV file not found: ${CSV_URL}`);
//     }

//     const csvText = await csvResponse.text();

//     // 2. PARSE CSV

//     const parsed = Papa.parse(csvText, {
//       header: true,
//       delimiter: ",",
//       skipEmptyLines: "greedy",

//       transformHeader: (header) =>
//         header.replace(/^\uFEFF/, "").trim(),

//       transform: (value) => value.trim(),
//     });

//     if (parsed.errors.length) {
//       const fatalErrors = parsed.errors.filter(
//         (error) => error.code !== "UndetectableDelimiter"
//       );

//       if (fatalErrors.length) {
//         throw new Error(
//           `CSV parsing failed: ${fatalErrors[0].message}`
//         );
//       }
//     }

//     const requiredHeaders = [
//       "clause_no_as_printed",
//       "description_as_in_document",
//       "suggested_field_key",
//       "section",
//     ];

//     const missingHeaders = requiredHeaders.filter(
//       (header) => !parsed.meta.fields?.includes(header)
//     );

//     if (missingHeaders.length) {
//       throw new Error(
//         `Missing CSV headers: ${missingHeaders.join(", ")}`
//       );
//     }

//     const csvRows = parsed.data.filter((row) =>
//       row.clause_no_as_printed ||
//       row.description_as_in_document ||
//       row.suggested_field_key
//     );

//     console.log("CSV headers:", parsed.meta.fields);
//     console.log("Total CSV records:", csvRows.length);
//     console.log("First CSV record:", csvRows[0]);

//     // 3. COLLECT NORMAL AND MATRIX ROWS

//     const normalRows = [];
//     const matrixItems = [];

//     csvRows.forEach((row) => {
//       const section = row.section?.trim() || "";

//       // Exclude document footer fields.

//       if (
//         normalize(section) === normalize("Document footer")
//       ) {
//         return;
//       }

//       const item = {
//         clause: row.clause_no_as_printed?.trim() || "",

//         description:
//           row.description_as_in_document?.trim() || "",

//         key: row.suggested_field_key?.trim() || "",

//         value: row.value ?? "",
//         base: row.base ?? "",
//         variant1: row.variant1 ?? "",
//         variant2: row.variant2 ?? "",
//       };

//       if (
//         normalize(section) ===
//         normalize("CO2 reducing technologies matrix")
//       ) {
//         matrixItems.push(item);
//       } else if (isCO2HeadingRow(item)) {
//   normalRows.push({
//     ...item,
//     isCO2Heading: true,
//   });
// } else {
//   normalRows.push(item);
// }
//     });


//     console.log("Normal rows:", normalRows.length);
//     console.log("Matrix rows:", matrixItems.length);

//     // 4. SPLIT NORMAL ROWS AFTER CAB TYPE

//     const cabTypeIndex = normalRows.findIndex(isCabTypeRow);

//     let firstPageRows = [];
//     let secondPageRows = [];

//     if (cabTypeIndex !== -1) {
//       firstPageRows = normalRows.slice(0, cabTypeIndex + 1);
//       secondPageRows = normalRows.slice(cabTypeIndex + 1);
//     } else {
//       // If Cab Type is not found, keep all normal rows together.
//       console.warn(
//         "Cab Type row was not found. All normal rows will be placed on page 1."
//       );

//       firstPageRows = normalRows;
//     }

//     // Extract Vehicle Class from normal rows.
// // It will be inserted after the Regenerative fields in the matrix.
// let vehicleClassRow = null;

// const vehicleClassIndex = secondPageRows.findIndex(isVehicleClassRow);

// if (vehicleClassIndex !== -1) {
//   [vehicleClassRow] = secondPageRows.splice(vehicleClassIndex, 1);
// }

// console.log("Vehicle Class extracted:", vehicleClassRow);

//     console.log("Page 1 rows:", firstPageRows.length);
//     console.log("Page 2 normal rows:", secondPageRows.length);

//     // 5. BUILD NORMAL TABLE ROWS

//    const buildNormalTableRows = (items) =>
//   items.map((row) => {

//     // CO2 heading: only Clause No. and Description
//     if (row.isCO2Heading || isCO2HeadingRow(row)) {
//       return {
//         values: [
//           row.clause,
//           row.description,
//         ],
//         bold: [true, true],

//         // Clause No. = 1200
//         // Description = 4800 + 3600
//         columnWidths: [1600, 8000],

//         // Merge Description across the Description and Value columns
//         gridSpans: [1, 2],
//       };
//     }

//     // All other rows remain unchanged
//     return {
//       values: [
//         row.clause,
//         row.description,
//         row.key
//           ? getFieldValue(form2Data, row.key, row.value)
//           : row.value,
//       ],
//       bold: getRowBoldConfig(row.clause),
//     };
//   });


//     // 6. PAGE 1 CONTENT

//     let bodyContent = "";

//     bodyContent += createMainHeadings();

//     if (firstPageRows.length) {
//   bodyContent += createTable(
//     [
//       "Clause No.",
//       "Description",
//       "",
//     ],
//     buildNormalTableRows(firstPageRows),
//      {
//     showHeader: true,
//     includeTechnicalHeading: true,
//   }
// );
// }

//     // Footer after Cab Type on page 1.

//     bodyContent += createFooterSection();




//     // 7. PAGE BREAK AND PAGE 2 CONTENT

// bodyContent += createPageBreak();

// bodyContent += createMainHeadings();
// if (secondPageRows.length) {
//   bodyContent += createTable(
//     [
//       "Clause No.",
//       "Description",
//       "",
//     ],
//     buildNormalTableRows(secondPageRows),
//     {
//       showHeader: false,
//       includeTechnicalHeading: true,
//     }
//   );
// }


// // 8. CO2 MATRIX ON PAGE 2

// if (matrixItems.length) {
//   console.log("[FORM 2] Complete form data:", form2Data);
// console.log("[FORM 2] Vehicle details (vbd-1):", form2Data?.["vbd-1"]);
// console.log("========== CO2 MATRIX DATA INSPECTION ==========");

// const technologyFields = [
//   "regenerativeBraking",
//   "startStopSystem",
//   "tyrePressureMonitoringSystem",
//   "sixOrMoreSpeedTransmission",
//   "anyOtherTechnologyDetails",
// ];

// const rootData =
//   form2Data?.data?.data ??
//   form2Data?.data ??
//   form2Data;

// const vehicleData =
//   rootData?.values?.["vbd-1"] ??
//   rootData?.["vbd-1"];

// console.log(
//   "[FORM 2] Actual T2 vehicle data:",
//   JSON.stringify(vehicleData, null, 2)
// );
// console.log("VBD-1 field names:", Object.keys(vehicleData || {}));

// technologyFields.forEach((field) => {
//   console.log(`[FIELD INSPECTION] ${field}`, {
//     directValue: vehicleData?.[field],
//     baseValue: vehicleData?.base?.[field],
//     variant1Value: vehicleData?.variant1?.[field],
//     variant2Value: vehicleData?.variant2?.[field],
//   });
// });

// console.log("Full VBD-1 data:", JSON.stringify(vehicleData, null, 2));
// console.log("Full Form 2 data:", JSON.stringify(form2Data, null, 2));

// console.log("===============================================");

// const matrixRows = matrixItems.map((row) => {
//   const baseValue = getVariantValue(
//     form2Data, row.key, "base", row.base
//   );

//   const variant1Value = getVariantValue(
//     form2Data, row.key, "variant1", row.variant1
//   );

//   const variant2Value = getVariantValue(
//     form2Data, row.key, "variant2", row.variant2
//   );

//   console.log("[FORM 2 MATRIX DEBUG]", {
//     clause: row.clause,
//     description: row.description,
//     csvKey: row.key,
//     mappedField: FIELD_KEY_MAP[row.key],
//     baseValue,
//     variant1Value,
//     variant2Value,
//   });

//   return {
//     values: [
//       row.description,
//       baseValue,
//       variant1Value,
//       variant2Value,
//     ],
//     bold: [false, false, false, false],
//   };
// });

//   bodyContent += createTable(
//     [
//       "",
//       "Base",
//       "Variant 1",
//       "Variant 2",
//     ],
//     matrixRows,
//      {
//     tableIndent: 90,
//   }
//   );
// }
// // 9. DISPLAY A3.4 VEHICLE CLASS AFTER THE REGENERATIVE MATRIX

// if (vehicleClassRow) {
//   bodyContent += createTable(
//     [
//       "Clause No.",
//       "Description",
//       "Value",
//     ],
//     buildNormalTableRows([vehicleClassRow]),
//     {
//       showHeader: false,
//       includeTechnicalHeading: false,
//       tableIndent: 90,
//     }
//   );
// } else {
//   console.warn("A3.4 Vehicle Class row was not found.");
// }
//     // Footer after remaining page 2 data.

//     bodyContent += createFooterSection();

//     // 9. VALIDATE CONTENT

//     console.log("Body XML length:", bodyContent.length);

//     console.log(
//       "Contains A1.0:",
//       bodyContent.includes("A1.0")
//     );

//     console.log(
//       "Contains Cab Type:",
//       bodyContent.toLowerCase().includes("cab")
//     );

//     if (
//       !bodyContent.trim() ||
//       !bodyContent.includes("A1.0")
//     ) {
//       throw new Error(
//         "Generated document is missing expected CSV content."
//       );
//     }

//     // 10. CREATE DOCX PACKAGE

//     const zip = new PizZip();
//     console.log("========== DOCX DEBUG ==========");
// console.log("CSV rows:", csvRows.length);
// console.log("Normal rows:", normalRows.length);
// console.log("Matrix rows:", matrixItems.length);
// console.log("Page 1 rows:", firstPageRows.length);
// console.log("Page 2 rows:", secondPageRows.length);
// console.log("Body XML length:", bodyContent.length);
// console.log("Document XML preview:", bodyContent.substring(0, 2000));

// console.log("Contains heading:", bodyContent.includes("Table 2"));
// console.log("Contains A1.0:", bodyContent.includes("A1.0"));
// console.log("Contains table XML:", bodyContent.includes("<w:tbl>"));
// console.log("Contains footer XML:", bodyContent.includes("Manufacturer"));

// console.log("================================");

//     // Content Types

//     zip.file(
//       "[Content_Types].xml",
//       `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>

//       <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">

//         <Default
//           Extension="rels"
//           ContentType="application/vnd.openxmlformats-package.relationships+xml"/>

//         <Default
//           Extension="xml"
//           ContentType="application/xml"/>

//         <Override
//           PartName="/word/document.xml"
//           ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>

//       </Types>`
//     );

//     // Root Relationships

//     zip.file(
//       "_rels/.rels",
//       `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>

//       <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">

//         <Relationship
//           Id="rId1"
//           Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
//           Target="word/document.xml"/>

//       </Relationships>`
//     );

//     // Document Relationships

//     zip.file(
//       "word/_rels/document.xml.rels",
//       `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>

//       <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
//       </Relationships>`
//     );

//     // Document XML

//     zip.file(
//       "word/document.xml",
//       createDocumentXml(bodyContent)
//     );

//     // 11. GENERATE DOCX

//     const output = zip.generate({
//       type: "blob",
//       mimeType:
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//     });

//     // 12. DOWNLOAD

//     const url = URL.createObjectURL(output);

//     const link = document.createElement("a");

//     link.href = url;

//     link.download = `Form2_${requestNumber}.docx`;

//     document.body.appendChild(link);

//     link.click();

//     document.body.removeChild(link);

//     setTimeout(() => {
//       URL.revokeObjectURL(url);
//     }, 1000);

//     console.log("Form 2 generated successfully");

//   } catch (error) {
//     console.error(
//       "Form 2 generation failed:",
//       error
//     );

//     throw error;
//   }
// };

// export default generateForm2;






import PizZip from "pizzip";

const WORD_NS =
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const XML_NS = "http://www.w3.org/XML/1998/namespace";

/**
 * Backend field key mapping.
 * Format: fieldKey: [subCategoryId, backendFieldName]
 */
const normalizeClause = (value) =>
  String(value || "")
    .replace(/\s+/g, "")
    .toUpperCase();

const isTable2Field = (field) => {
  const tables = field?.tables || [];

  // If tables are not configured, allow clause matching.
  if (!tables.length) return true;

  return tables.some((table) => {
    const tableId = String(table).toUpperCase();

    return tableId === "T2" || tableId.startsWith("T2-");
  });
};

// Find backend configuration using the clause printed in Word.
const getFieldConfigsByClause = (fields, clause) => {
  const targetClause = normalizeClause(clause);

  return (fields || []).filter((field) => {
    const clauses = String(field?.clauseNumber || "")
      .split(",")
      .map(normalizeClause);

    return (
      clauses.includes(targetClause) &&
      isTable2Field(field)
    );
  });
};

// Find a configuration by its actual backend field name.
// Used for the CO2 technology matrix.
const getFieldConfigByName = (
  fields,
  fieldName,
  subCategoryId = "vbd-1"
) => {
  return (fields || []).find(
    (field) =>
      field?.name === fieldName &&
      field?.subCategoryId === subCategoryId &&
      isTable2Field(field)
  ) || null;
};

// Retrieve saved value using the backend configuration.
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

  const prefix = String(fieldConfig?.prefix || "");
  const suffix = String(fieldConfig?.suffix || "");

  if (
    prefix &&
    !text.toLowerCase().startsWith(prefix.trim().toLowerCase())
  ) {
    text = `${prefix} ${text}`;
  }

  if (
    suffix &&
    !text.toLowerCase().endsWith(suffix.trim().toLowerCase())
  ) {
    text = `${text} ${suffix}`;
  }

  return text;
};


/**
 * Actual row/cell positions in the uploaded official Table2.docx.
 * All indexes are zero-based.
 */

const FORM2_LAYOUT = [
  // A1 - Manufacturer details
  { key: "manufacturerNameAndAddress", row: 3, cell: 2 },
  { key: "manufacturerTelephoneNo", row: 4, cell: 2 },
  { key: "manufacturerEmailAddress", row: 5, cell: 2 },
  { key: "authorizedPersonNameAndContactDetails", row: 6, cell: 2 },
  { key: "modelAndVariants", row: 7, cell: 2 },
  { key: "baseFuelTypeAndBlendLevel", row: 8, cell: 2 },

  // A1.6 - Manufacturing plant details
  { key: "plantsOfManufacture", row: 9, cell: 2 },
  { key: "vehicleManufacturingPlantNameAndAddress", row: 10, cell: 2 },
  { key: "engineManufacturingPlantNameAndAddress", row: 11, cell: 2 },
  { key: "importerNameAndAddress", row: 12, cell: 2 },
  { key: "importerTelephoneNo", row: 13, cell: 2 },
  { key: "importerEmailAddress", row: 14, cell: 2 },
  { key: "importerContactPerson", row: 15, cell: 2 },

  // A2 - Vehicle details
  { key: "vehicleType", row: 16, cell: 2 },
  { key: "typeOfVehicle", row: 17, cell: 2 },
  { key: "vehicleUsage", row: 18, cell: 2 },
  { key: "vehicleControl", row: 19, cell: 2 },
  { key: "vehicleDrive", row: 20, cell: 2 },
  { key: "cabType", row: 21, cell: 2 },
  { key: "loadBody", row: 22, cell: 2 },
  { key: "vehicleCategoryAsPerIS14272_2011", row: 23, cell: 2 },
  { key: "vehicleAvailableModes", row: 24, cell: 2 },
  { key: "vehicleDefaultMode", row: 25, cell: 2 },

  // A3 - Vehicle performance
  { key: "maxRecommendedGradeabilityDegrees", row: 27, cell: 2 },
  { key: "maxDesignSpeedKmph", row: 28, cell: 2 },
  { key: "vehicleMaxSpeedUnladenKmph", row: 29, cell: 2 },
  { key: "vehicleMaxSpeedLadenKmph", row: 30, cell: 2 },

  // A3.3 - CO2 reducing technologies available (Yes/No)
  { key: "co2ReducingTechnologiesAvailable", row: 31, cell: 1 },

  // A4 - Vehicle class
  { key: "vehicleClass", row: 38, cell: 2 },
];

/**
 * CO2 technology matrix.
 * Rows 33-37, columns:
 * 1 = Base
 * 2 = Variant 1
 * 3 = Variant 2
 */
const TECHNOLOGY_LAYOUT = [
  { field: "regenerativeBraking", row: 33 },
  { field: "startStopSystem", row: 34 },
  { field: "tyrePressureMonitoringSystem", row: 35 },
  { field: "sixOrMoreSpeedTransmission", row: 36 },
  { field: "anyOtherTechnology", row: 37 },
];

const VARIANTS = [
  { name: "Base", cell: 1 },
  { name: "Variant1", cell: 2 },
  { name: "Variant2", cell: 3 },
];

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
    .join("");

const getRowClause = (row) => {
  const cells = getChildren(row, "tc");

  if (!cells.length) return "";

  const firstCellText = getCellText(cells[0]);

  const match = firstCellText.match(
    /[A-Z]\s*\d+(?:\.\d+)*/i
  );

  return match ? normalizeClause(match[0]) : "";
};


/**
* Remove empty paragraphs after the final table.
* Preserve section properties, headers, footers and page settings.
*/
const removeTrailingEmptyParagraphs = (xmlDocument) => {
  const body = xmlDocument.getElementsByTagNameNS(
    WORD_NS,
    "body"
  )[0];

  if (!body) return;

  const children = Array.from(body.children);

  // Find the last table in the document body.
  let lastTableIndex = -1;

  children.forEach((child, index) => {
    if (
      child.namespaceURI === WORD_NS &&
      child.localName === "tbl"
    ) {
      lastTableIndex = index;
    }
  });

  if (lastTableIndex === -1) return;

  // Remove only empty paragraphs occurring after the last table.
  const trailingElements = children.slice(lastTableIndex + 1);

  trailingElements.forEach((element) => {
    if (
      element.namespaceURI !== WORD_NS ||
      element.localName !== "p"
    ) {
      return;
    }

    const hasContent =
      element.getElementsByTagNameNS(WORD_NS, "t").length > 0 ||
      element.getElementsByTagNameNS(WORD_NS, "br").length > 0 ||
      element.getElementsByTagNameNS(WORD_NS, "drawing").length > 0 ||
      element.getElementsByTagNameNS(WORD_NS, "pict").length > 0 ||
      element.getElementsByTagNameNS(WORD_NS, "object").length > 0;

    if (!hasContent) {
      body.removeChild(element);
    }
  });
};

const formatFieldValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => formatFieldValue(item))
      .filter(Boolean)
      .join(", ");
  }

  if (typeof value === "object") {
    // Handle common saved form value structures.
    if ("value" in value) {
      return formatFieldValue(value.value);
    }

    if ("label" in value) {
      return formatFieldValue(value.label);
    }

    return Object.entries(value)
      .filter(([, item]) => item !== null && item !== undefined && item !== "")
      .map(([key, item]) => `${key}: ${formatFieldValue(item)}`)
      .join(", ");
  }

  return String(value);
};

/**
 * Support API responses wrapped as:
 * { data: ... }, { data: { data: ... } }, or direct form data.
 */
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



/**
 * Find variant value in common backend data structures.
 *
 * Supports:
 * fieldName: { Base: ..., Variant1: ..., Variant2: ... }
 * vehicleData: { Base: { fieldName: ... } }
 * fieldName_Base / fieldName_Variant1 / fieldName_Variant2
 */

const getVariantValue = (data, fieldName, variantName) => {
  const vehicleData = data?.["vbd-1"] || {};

  // Exact field names from your backend response
  const variantKeyMap = {
    Base: `${fieldName}_base`,
    Variant1: `${fieldName}_variant1`,
    Variant2: `${fieldName}_variant2`,
  };

  const key = variantKeyMap[variantName];

  if (!key) {
    return undefined;
  }

  // First read the exact variant-specific field.
  const variantValue = vehicleData[key];

  if (
    variantValue !== undefined &&
    variantValue !== null &&
    variantValue !== ""
  ) {
    return variantValue;
  }

  // Fallback to the main field only for Base.
  if (variantName === "Base") {
    return vehicleData[fieldName];
  }

  return undefined;
};


/**
 * Replace text inside an existing Word table cell.
 * Keeps the existing cell and paragraph formatting.
 */

const setCellText = (xmlDocument, cell, value) => {
  const textValue = formatFieldValue(value);

  if (!textValue) {
    return;
  }

  let paragraph = getChildren(cell, "p")[0];

  if (!paragraph) {
    paragraph = xmlDocument.createElementNS(WORD_NS, "w:p");
    cell.appendChild(paragraph);
  }

  const existingRuns = getChildren(paragraph, "r");
  const firstRun = existingRuns[0];

  const runProperties = firstRun
    ? getChildren(firstRun, "rPr")[0]
    : null;

  // Remove existing text runs.
  existingRuns.forEach((run) => paragraph.removeChild(run));

  const newRun = xmlDocument.createElementNS(WORD_NS, "w:r");

  // Preserve existing font formatting.
  const properties = runProperties
    ? runProperties.cloneNode(true)
    : xmlDocument.createElementNS(WORD_NS, "w:rPr");

  // Increase dynamically populated data font size.
  // Word uses half-point units: 28 = 14 pt.
  let size = getChildren(properties, "sz")[0];

  if (!size) {
    size = xmlDocument.createElementNS(WORD_NS, "w:sz");
    properties.appendChild(size);
  }

  size.setAttributeNS(WORD_NS, "w:val", "28");

  let sizeComplex = getChildren(properties, "szCs")[0];

  if (!sizeComplex) {
    sizeComplex = xmlDocument.createElementNS(WORD_NS, "w:szCs");
    properties.appendChild(sizeComplex);
  }

  sizeComplex.setAttributeNS(WORD_NS, "w:val", "28");

  newRun.appendChild(properties);

  const textNode = xmlDocument.createElementNS(WORD_NS, "w:t");
  textNode.setAttributeNS(XML_NS, "xml:space", "preserve");
  textNode.textContent = textValue;

  newRun.appendChild(textNode);
  paragraph.appendChild(newRun);
};


/**
 * Populate the official Table 2 DOCX template.
 */
const generateForm2 = async (formData, submissionId, fields = []) => {
  try {
    if (!formData) {
      throw new Error("Form 2 data is empty");
    }

    const data = normalizeFormData(formData);

    // Load the original official DOCX.
    const templateUrl = `${process.env.PUBLIC_URL}/template/Table2.docx`;

    const response = await fetch(templateUrl);

    if (!response.ok) {
      throw new Error(
        `Failed to load Table 2 template: ${response.status}`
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

    if (xmlDocument.getElementsByTagName("parsererror").length) {
      throw new Error("Unable to parse Table 2 Word document");
    }

    const tables = Array.from(
      xmlDocument.getElementsByTagNameNS(WORD_NS, "tbl")
    );

    const table = tables[0];

    if (!table) {
      throw new Error("Table 2 table not found");
    }

    const rows = getChildren(table, "tr");

    
// Populate ordinary fields dynamically using Word clause numbers.
for (const mapping of FORM2_LAYOUT) {
  const { row, cell } = mapping;

  const rowElement = rows[row];

  if (!rowElement) {
    console.warn(
      `[FORM 2] Row ${row} not found`
    );
    continue;
  }

  const clause = getRowClause(rowElement);

  if (!clause) {
    console.warn(
      `[FORM 2] Clause not found in Word row ${row}`
    );
    continue;
  }

  const matchingConfigs = getFieldConfigsByClause(
    fields,
    clause
  );

  if (!matchingConfigs.length) {
    console.warn(
      `[FORM 2] No backend field configuration for clause ${clause}`
    );
    continue;
  }

  if (matchingConfigs.length > 1) {
    console.warn(
      `[FORM 2] Multiple backend fields found for clause ${clause}:`,
      matchingConfigs.map((field) => ({
        subCategoryId: field.subCategoryId,
        name: field.name,
      }))
    );
  }

  // Assumes one field configuration per ordinary clause.
  const fieldConfig = matchingConfigs[0];

  const cells = getChildren(rowElement, "tc");
  const targetCell = cells[cell];

  if (!targetCell) {
    console.warn(
      `[FORM 2] Target cell ${cell} not found for clause ${clause}`
    );
    continue;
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
    continue;
  }

  const finalValue = applyDynamicAffixes(
    rawValue,
    fieldConfig
  );

  console.log(`[FORM 2] Clause ${clause}`, {
    fieldName: fieldConfig.name,
    subCategoryId: fieldConfig.subCategoryId,
    rawValue,
    prefix: fieldConfig.prefix,
    suffix: fieldConfig.suffix,
    finalValue,
  });

  setCellText(
    xmlDocument,
    targetCell,
    finalValue
  );
}




    // Populate Base, Variant 1 and Variant 2 technology values.
    for (const technology of TECHNOLOGY_LAYOUT) {
      const rowElement = rows[technology.row];

      if (!rowElement) {
        console.warn(
          `[FORM 2] Technology row ${technology.row} not found`
        );
        continue;
      }

      const cells = getChildren(rowElement, "tc");

      for (const variant of VARIANTS) {
        const targetCell = cells[variant.cell];

        if (!targetCell) {
          console.warn(
            `[FORM 2] Variant cell ${variant.cell} not found in row ${technology.row}`
          );
          continue;
        }

        const value = getVariantValue(
          data,
          technology.field,
          variant.name
        );

        if (value !== undefined && value !== null && value !== "") {
          setCellText(xmlDocument, targetCell, value);
        }
      }
    }

    // Update only document.xml. Other official template parts remain intact.
    // Remove unnecessary trailing blank paragraphs.
    removeTrailingEmptyParagraphs(xmlDocument);

    // Update only document.xml. Other official template parts remain intact.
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
    link.download = `Table2-${submissionId || "document"}.docx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);

    console.log("[FORM 2] Official Table 2 generated successfully");
  } catch (error) {
    console.error("[FORM 2] Generation error:", error);
    throw error;
  }
};

export default generateForm2;

