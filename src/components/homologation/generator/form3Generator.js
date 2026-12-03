// import Papa from "papaparse";
// import {
//   Document,
//   Packer,
//   Paragraph,
//   Table,
//   TableRow,
//   TableCell,
//   WidthType,
//   BorderStyle,
//   AlignmentType,
//   HeadingLevel,
//   PageNumber,
//   Footer,
//   Header,
//   TextRun,
//   HeightRule, // ADD THIS
//   VerticalMergeType,
// } from "docx";

// // Remove characters that are not allowed in Word XML.
// const cleanWordText = (value) => {
//   return String(value ?? "").replace(
//     /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,
//     " "
//   );
// };

// const footerCell = (text, width) => {
//   const redBorder = {
//     style: BorderStyle.SINGLE,
//     size: 8,
//     color: "FF0000",
//   };

//   return new TableCell({
//     width: {
//       size: width,
//       type: WidthType.DXA,
//     },

//     borders: {
//       top: redBorder,
//       bottom: redBorder,
//       left: redBorder,
//       right: redBorder,
//     },

//     margins: {
//       top: 60,
//       bottom: 60,
//       left: 100,
//       right: 100,
//     },

//     verticalAlign: "top",

//     children: String(text).split("\n").map(
//       (line) =>
//         new Paragraph({
//           spacing: {
//             before: 0,
//             after: 0,
//           },
//           children: [
//             new TextRun({
//               text: line,
//               bold: true,
//               font: FONT_NAME,
//               size: BODY_FONT_SIZE,
//               color: "FF0000",
//               size: 22,
//             }),
//           ],
//         })
//     ),
//   });
// };


// const FONT_NAME = "Times New Roman";
// const BODY_FONT_SIZE = 24; // 12 pt


// const normalizeClause = (value) =>
//   String(value || "").replace(/\s+/g, "").trim();

// const formatFieldValue = (value) => {
//   if (value === null || value === undefined || value === "") return "";
//   if (Array.isArray(value)) return value.join(", ");
//   if (typeof value === "object") return JSON.stringify(value);
//   return String(value);
// };

// const applyFormDataToRows = (rows, formData) => {
//   const clauseValues = new Map();

//   // Read values stored in each subcategory.
//   Object.entries(formData || {}).forEach(([subCategoryId, fields]) => {
//     if (subCategoryId === "_clauseNumbers" || !fields) return;
//     if (typeof fields !== "object") return;

//     const fieldMappings =
//       formData?._clauseNumbers?.[subCategoryId] || {};

//     Object.entries(fieldMappings).forEach(([fieldName, mappings]) => {
//       const t3Mappings = (Array.isArray(mappings) ? mappings : []).filter(
//         (mapping) =>
//           mapping.tableId === "T3" ||
//           String(mapping.tableId || "").startsWith("T3-")
//       );

//       if (!t3Mappings.length) return;

//       const values = [];

//       const baseValue =
//         fields[fieldName] ?? fields[`${fieldName}_base`];

//       const formattedBase = formatFieldValue(baseValue);

//       if (formattedBase) {
//         values.push(formattedBase);
//       }

//       const variantValues = {
//         base: formattedBase,
//         variant1: formatFieldValue(fields[`${fieldName}_variant1`]),
//         variant2: formatFieldValue(fields[`${fieldName}_variant2`]),
//         variant3: formatFieldValue(fields[`${fieldName}_variant3`]),
//         variant4: formatFieldValue(fields[`${fieldName}_variant4`]),
//       };

//       if (!values.length) return;

//       // Map this field's value to its corresponding T3 clause.
//       t3Mappings.forEach((mapping) => {
//         const clause = normalizeClause(mapping.clauseNumber);
//         if (!clause) return;

//         if (!clauseValues.has(clause)) {
//           clauseValues.set(clause, []);
//         }

//         clauseValues.get(clause).push({
//           values,
//           variantValues,
//         });
//       });
//     });
//   });

//   // Insert the saved values into matching CSV rows.
//   rows.forEach((row) => {
//     const clause = normalizeClause(row["Clause No."]);
//     const mappedValues = clauseValues.get(clause);

//     if (!mappedValues?.length) return;

//     // Keep the existing normal-row behavior.
//     row["Value"] = [
//       ...new Set(mappedValues.flatMap((item) => item.values)),
//     ].join("\n");

//     // Preserve individual variant values for weight rows.
//     if (
//       ["B2.1", "B2.1.1", "B2.1.2", "B2.1.3"].includes(clause)
//     ) {
//       row.__variantValues = mappedValues.reduce(
//         (result, item) => ({
//           base: result.base || item.variantValues.base,
//           variant1: result.variant1 || item.variantValues.variant1,
//           variant2: result.variant2 || item.variantValues.variant2,
//           variant3: result.variant3 || item.variantValues.variant3,
//           variant4: result.variant4 || item.variantValues.variant4,
//         }),
//         {
//           base: "",
//           variant1: "",
//           variant2: "",
//           variant3: "",
//           variant4: "",
//         }
//       );
//     }
//   });

//   console.log("T3 clause values mapped:", clauseValues);
//   console.log(
//     "CSV rows containing saved values:",
//     rows.filter((row) => row["Value"]?.trim()).map((row) => ({
//       clause: row["Clause No."],
//       value: row["Value"],
//     }))
//   );

//   return rows;
// };

// const generateForm3 = async (formData, submissionId) => {
//   try {
//     // Read CSV from public/templates/Table3.csv
//     const response = await fetch(
//       `${process.env.PUBLIC_URL}/template/Table3.csv`
//     );

//     if (!response.ok) {
//       throw new Error("Unable to load Form 3 CSV file.");
//     }

//     const csvText = await response.text();

//     const delimiter = csvText.includes("\t") ? "\t" : ",";

//     const parsed = Papa.parse(csvText, {
//       header: true,
//       delimiter,
//       skipEmptyLines: "greedy",
//       transformHeader: (header) =>
//         header.replace(/^\uFEFF/, "").trim(),
//       transform: (value) => value.trim(),
//     });

//     console.log("Total parsed rows:", parsed.data.length);
//     console.log("CSV parsing errors:", parsed.errors);
//     console.log(
//       "Last 15 parsed rows:",
//       parsed.data.slice(-15).map((row) => ({
//         clause: row["Clause No."],
//         description: row["Description"],
//       }))
//     );

//     console.log("Detected delimiter:", delimiter === "\t" ? "TAB" : "COMMA");
//     console.log("CSV headers:", parsed.meta.fields);

//     if (!parsed.meta.fields || parsed.meta.fields.length < 3) {
//       throw new Error(
//         `Invalid CSV columns. Detected: ${JSON.stringify(parsed.meta.fields)}`
//       );
//     }

//     console.log("CSV headers:", parsed.meta.fields);
//     console.log("CSV row count:", parsed.data.length);
//     if (parsed.errors.length) {
//       throw new Error(parsed.errors[0].message);
//     }

//     let rows = parsed.data.map((row) => ({ ...row }));
//     const requiredHeaders = ["Clause No.", "Description", "Value"];

//     if (
//       !requiredHeaders.every((header) =>
//         parsed.meta.fields?.includes(header)
//       )
//     ) {
//       throw new Error(
//         "CSV must contain Clause No., Description and Value columns."
//       );
//     }

//     // Map backend T3 values into the corresponding CSV clauses.
//     console.log("========== FORM 3 DATA RECEIVED ==========");
//     console.log(JSON.stringify(formData, null, 2));

//     rows = applyFormDataToRows(rows, formData);

//     const border = {
//       style: BorderStyle.SINGLE,
//       size: 1,
//       color: "000000",
//     };

//     const borders = {
//       top: border,
//       bottom: border,
//       left: border,
//       right: border,
//     };

//     // Seven underlying columns for the normal table and Weights row.
//     const columnWidths = [
//       1200, // Clause No.
//       2450, // Description / Weights
//       750,  // Base
//       1270, // Variant 1
//       1270, // Variant 2
//       820,  // Variant 3
//       2240, // Variant 4 / Value
//     ];

//     // Combined widths
//     const descriptionWidth = 6560;
//     const totalTableWidth = 10000;

//     const cell = (text, width, bold = false) =>
//       new TableCell({
//         width: {
//           size: width,
//           type: WidthType.PERCENTAGE,
//         },
//         borders,
//         margins: {
//           top: 90,
//           bottom: 90,
//           left: 100,
//           right: 100,
//         },
//         verticalAlign: "center",
//         children: [
//           new Paragraph({
//             alignment: AlignmentType.LEFT,
//             spacing: {
//               before: 0,
//               after: 0,
//             },
//             children: [
//               new TextRun({
//                 text: cleanWordText(text),
//                 bold,
//                 font: FONT_NAME,
//                 size: BODY_FONT_SIZE,
//                 size: 22,
//               }),
//             ],
//           }),
//         ],
//       });

//     const gridCell = (
//       text,
//       width,
//       bold = false,
//       columnSpan = 1
//     ) =>
//       new TableCell({
//         width: {
//           size: width,
//           type: WidthType.DXA,
//         },
//         columnSpan,
//         borders,
//         margins: {
//           top: 90,
//           bottom: 90,
//           left: 100,
//           right: 100,
//         },
//         verticalAlign: "center",
//         children: [
//           new Paragraph({
//             alignment: AlignmentType.LEFT,
//             spacing: {
//               before: 0,
//               after: 0,
//             },
//             children: [
//               new TextRun({
//                 text: cleanWordText(text),
//                 bold,
//                 font: FONT_NAME,
//                 size: BODY_FONT_SIZE,
//                 size: 22,
//               }),
//             ],
//           }),
//         ],
//       });

//     // Remove only completely empty rows.
//     // Keep rows where Clause No. is blank but Description contains text.
//     const groupedRows = [];

//     let insideB2831 = false;

//     for (let i = 0; i < rows.length; i++) {
//       const row = rows[i];
//       const clause = (row["Clause No."] || "").trim();

//       // B28.3.1: Keep your existing behavior of skipping
//       // its CSV subtable description rows.
//       if (clause === "B28.3.1") {
//         insideB2831 = true;
//         groupedRows.push(row);
//         continue;
//       }

//       if (insideB2831 && !clause) {
//         continue;
//       }

//       if (clause) {
//         insideB2831 = false;
//       }

//       // B46.1: Collect Group 0 through Group III.

//       // B46.1: Collect only Mass Group through Group III.
//       // Stop before the Key of letters row.
//       if (clause === "B 46.1" || clause === "B46.1") {
//         const groupRows = [];

//         let j = i + 1;

//         while (
//           j < rows.length &&
//           !(rows[j]["Clause No."] || "").trim()
//         ) {
//           const description = (
//             rows[j]["Description"] || ""
//           ).trim();

//           // Stop before Key of letters.
//           if (/^Key of letters/i.test(description)) {
//             break;
//           }

//           // Keep only Mass Group and Group 0 through Group III.
//           if (
//             description === "Mass Group" ||
//             /^Group\s+(0\+?|I{1,3})\b/i.test(description)
//           ) {
//             groupRows.push(rows[j]);
//           }

//           j++;
//         }

//         groupedRows.push({
//           ...row,
//           __b461Groups: groupRows,
//         });

//         console.log(
//           "B46.1 rows included:",
//           groupRows.map((group) => group["Description"])
//         );

//         // Skip the collected rows, but do not skip the Key of letters row.
//         i = j - 1;
//         continue;
//       }


//       // Keep normal non-empty rows and continuation rows.
//       if (
//         clause !== "" ||
//         (row["Description"] || "").trim() !== "" ||
//         (row["Value"] || "").trim() !== ""
//       ) {
//         groupedRows.push(row);
//       }
//     }

//     console.log("Rows sent to Word table:", groupedRows.length);

//     console.log("Rows sent to Word table:", groupedRows.length);

//     console.log("Rows sent to Word table:", groupedRows.length);





//     // Create the table header.
//     const createHeaderRow = () =>
//       new TableRow({
//         tableHeader: true,
//         children: [
//           gridCell("Clause No.", 1200, true),
//           gridCell("Description", descriptionWidth, true, 5),
//           gridCell(" ", 2240, true),
//         ],
//       });

//     // Technical specification title row spanning all 3 columns.
//     const createTitleRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           new TableCell({
//             columnSpan: 7,
//             width: {
//               size: totalTableWidth,
//               type: WidthType.DXA,
//             },
//             borders,
//             margins: {
//               top: 100,
//               bottom: 100,
//               left: 120,
//               right: 100,
//             },
//             children: [
//               new Paragraph({
//                 alignment: AlignmentType.LEFT,
//                 spacing: {
//                   before: 0,
//                   after: 0,
//                 },
//                 children: [
//                   new TextRun({
//                     text:
//                       "TECHNICAL SPECIFICATION -FOUR WHEELERS AND ABOVE\nPART B -VEHICLE OVERALL",
//                     bold: true,
//                     size: 24,
//                   }),
//                 ],
//               }),
//             ],
//           }),
//         ],
//       });


//     const createWeightsRow = (row) =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell(row["Clause No."] || "", 1200, true),

//           gridCell(
//             row["Description"] || "Weights :",
//             2450,
//             true
//           ),

//           gridCell("Base", 750, true),
//           gridCell("Variant 1", 1270, true),
//           gridCell("Variant 2", 1270, true),
//           gridCell("Variant 3", 820, true),
//           gridCell("Variant 4", 2240, true),
//         ],
//       });

//     // Continue the Base and Variant columns below the Weights heading.

//     const createWeightsDetailRow = (row) => {
//       // Values are populated separately for each variant.
//       const values = row.__variantValues || {};

//       return new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell(row["Clause No."] || "", 1200),
//           gridCell(row["Description"] || "", 2450),

//           gridCell(values.base || "", 750),
//           gridCell(values.variant1 || "", 1270),
//           gridCell(values.variant2 || "", 1270),
//           gridCell(values.variant3 || "", 820),
//           gridCell(values.variant4 || "", 2240),
//         ],
//       });
//     };



//     // B3.1.1 and B3.1.2
//     const createB31InfoRow = (row) => {
//       const clause = (row["Clause No."] || "").trim();

//       return new TableRow({
//         cantSplit: true,
//         children: [
//           // Clause number
//           gridCell(row["Clause No."] || "", 1200, true),

//           // Original description
//           gridCell(row["Description"] || "", 2450),

//           // B3.1.1: Instruction
//           // B3.1.2: Compliance
//           gridCell(
//             clause === "B3.1.1"
//               ? "This information shall be requested only after implementation of AIS-142"
//               : "Compliance ( Yes / No)",
//             4110,
//             false,
//             4
//           ),

//           // Value
//           gridCell(row["Value"] || "", 2240),
//         ],
//       });
//     };


//     // B3.1.4, B3.1.5 and B3.1.7:
//     // Description | Front | Rear | Value
//     const createFrontRearRow = (row, showLabels = false) =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell(row["Clause No."] || "", 1200),

//           gridCell(row["Description"] || "", 2450),

//           // Front column
//           gridCell(showLabels ? "Front" : "", 2020, false, 2),

//           // Rear column
//           gridCell(showLabels ? "Rear" : "", 2090, false, 2),

//           gridCell(row["Value"] || "", 2240),
//         ],
//       });

//     // B8.8 - Inner | Outer
//     const createB88SubheaderRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell("", 1200),
//           gridCell("Inner", 3200, false, 2),
//           gridCell("Outer", 3360, false, 3),
//           gridCell("", 2240),
//         ],
//       });


//     // B11.4.1.5 and B11.4.2.5 - Left | Right
//     const createLeftRightSubheaderRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell("", 1200),
//           gridCell("Left", 3200, false, 2),
//           gridCell("Right", 3360, false, 3),
//           gridCell("", 2240),
//         ],
//       });

//     // B4.7.1 - CVT transmission gear ratio subcolumns
//     // B4.7.1 - Gear ratio subheader row
//     // Gear | Internal gearbox ratios | Final drive ratios | Total gear ratios
//     const createB471SubheaderRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell("", 1200),
//           gridCell("Gear", 2450, true),
//           gridCell(
//             "Internal gearbox ratios (Ratios of engine to gearbox output shaft revolutions)",
//             2020,
//             true,
//             2
//           ),
//           gridCell(
//             "Final drive ratios (Ratio of gearbox output shaft to driven wheel revolutions)",
//             2090,
//             true,
//             2
//           ),
//           gridCell("Total gear ratios", 2240, true),
//         ],
//       });

//     // B22.2.6 - Subheader row
//     const createB2216SubheaderRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell("", 1200),
//           gridCell("Description", 2450, true),
//           gridCell("Make", 750, true),
//           gridCell(
//             "ID Number / Part Number / Drawing Number (Seat Manufacturer / Vehical  Manufacturer)",
//             2540,
//             true,
//             2
//           ),
//           gridCell("Part (Seat Vehicle)", 820, true),
//           gridCell("Weight (kg)", 2240, true),
//         ],
//       });
//     // B22.2.6 - Seat subheader row
//     // Description | Make | ID Number / Number / Drawing Number
//     // | Part (Seat Vehicle) | Weight (kg)

//     const createB2226SubheaderRow = () =>
//       new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell("", 1200),
//           gridCell("Description", 2450, true),
//           gridCell("Make", 750, true),
//           gridCell(
//             "ID Number / Part Number / Drawing Number (Seat Manufacturer / Vehical  Manufacturer)",
//             2540,
//             true,
//             2
//           ),
//           gridCell("Part (Seat Vehicle)", 820, true),
//           gridCell("Weight (kg)", 2240, true),
//         ],
//       });

//     const createB212Row = (row) =>
//       new TableRow({
//         cantSplit: false,
//         children: [
//           gridCell(row["Clause No."] || "B21.2", 1200, true),

//           new TableCell({
//             columnSpan: 6,
//             width: {
//               size: 8800,
//               type: WidthType.DXA,
//             },
//             borders,
//             margins: {
//               top: 60,
//               bottom: 60,
//               left: 100,
//               right: 100,
//             },
//             children: [
//               new Paragraph({
//                 spacing: {
//                   before: 0,
//                   after: 100,
//                 },
//                 children: [
//                   new TextRun({
//                     text: cleanWordText(
//                       row["Description"] ||
//                       "Section views of all the seat belt anchorages."
//                     ),
//                     size: 22,
//                     font: FONT_NAME,
//                     size: BODY_FONT_SIZE,
//                   }),
//                 ],
//               }),
//               createB212Table(),
//               new Paragraph({
//                 children: [],
//               }),
//             ],
//           }),
//         ],
//       });

//     // Create a data row.
//     const createDataRow = (row) => {
//       const clause = (row["Clause No."] || "").trim();

//       // B2.0 - Weights heading.
//       if (clause === "B2.0") {
//         return createWeightsRow(row);
//       }

//       // B2.1 through B2.1.3 - Weight variant columns.
//       const weightsDetailClauses = [
//         "B2.1",
//         "B2.1.1",
//         "B2.1.2",
//         "B2.1.3",
//       ];

//       if (weightsDetailClauses.includes(clause)) {
//         return createWeightsDetailRow(row);
//       }

//       // B3.1.1 and B3.1.2 - Instruction / compliance cell.
//       const b31InfoClauses = [
//         "B3.1.1",
//         "B3.1.2",
//       ];

//       if (b31InfoClauses.includes(clause)) {
//         return createB31InfoRow(row);
//       }

//       // B3.1.4 - Front and Rear headings.
//       if (clause === "B3.1.4") {
//         return createFrontRearRow(row, true);
//       }

//       // B3.1.5 and B3.1.7 - Front and Rear entry cells.
//       const frontRearClauses = [
//         "B3.1.5",
//         "B3.1.7",
//       ];

//       if (frontRearClauses.includes(clause)) {
//         return createFrontRearRow(row, false);
//       }

//       if (clause === "B21.2") {
//         return createB212Row(row);
//       }

//       // All other clauses use the normal layout.
//       return new TableRow({
//         cantSplit: true,
//         children: [
//           gridCell(row["Clause No."] || "", 1200),

//           gridCell(
//             row["Description"] || "",
//             descriptionWidth,
//             false,
//             5
//           ),

//           gridCell(row["Value"] || "", 2240),
//         ],
//       });
//     };

//     const createB212Cell = (
//       text,
//       width,
//       options = {}
//     ) =>
//       new TableCell({
//         width: {
//           size: width,
//           type: WidthType.DXA,
//         },
//         columnSpan: options.columnSpan || 1,
//         verticalMerge: options.verticalMerge,
//         borders,
//         margins: {
//           top: 60,
//           bottom: 60,
//           left: 100,
//           right: 100,
//         },
//         verticalAlign: "top",
//         children: [
//           new Paragraph({
//             spacing: {
//               before: 0,
//               after: 0,
//             },
//             children: [
//               new TextRun({
//                 text: cleanWordText(text),
//                 bold: options.bold || false,
//                 size: 22,
//                 font: FONT_NAME,
//                 size: BODY_FONT_SIZE,
//               }),
//             ],
//           }),
//         ],
//       });

//     // B28.3.1 - Safety belts and restraint systems
//     const createB2831Table = () => {
//       const widths = [2700, 1200, 900, 1300, 2700];

//       const subCell = (
//         text,
//         width,
//         options = {}
//       ) =>
//         new TableCell({
//           width: {
//             size: width,
//             type: WidthType.DXA,
//           },
//           columnSpan: options.columnSpan || 1,
//           verticalMerge: options.verticalMerge,
//           borders,
//           margins: {
//             top: 60,
//             bottom: 60,
//             left: 100,
//             right: 100,
//           },
//           verticalAlign: "top",
//           children: [
//             new Paragraph({
//               spacing: {
//                 before: 0,
//                 after: 0,
//               },
//               children: [
//                 new TextRun({
//                   text: cleanWordText(text),
//                   bold: options.bold || false,
//                   size: 22,
//                   font: FONT_NAME,
//                   size: BODY_FONT_SIZE,
//                 }),
//               ],
//             }),
//           ],
//         });

//       const rows = [];

//       // Header row
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             subCell("Row of Seat", widths[0], { bold: true }),
//             subCell("Location*", widths[1], { bold: true }),
//             subCell("Type of seat belt", widths[2], { bold: true }),
//             subCell("Variant (if applicable)", widths[3], { bold: true }),
//             subCell(
//               "Belt adjustment device for height (indicate yes/no/optional)",
//               widths[4],
//               { bold: true }
//             ),
//           ],
//         })
//       );

//       // First row of seats - L, C, R
//       ["L", "C", "R"].forEach((location, index) => {
//         rows.push(
//           new TableRow({
//             cantSplit: true,
//             children: [
//               subCell(
//                 index === 0 ? "First row of seats" : "",
//                 widths[0],
//                 {
//                   verticalMerge:
//                     index === 0
//                       ? VerticalMergeType.RESTART
//                       : VerticalMergeType.CONTINUE,
//                 }
//               ),
//               subCell(location, widths[1]),
//               subCell("", widths[2]),
//               subCell("", widths[3]),
//               subCell("", widths[4]),
//             ],
//           })
//         );
//       });

//       // Second row of seats - L, C, R
//       ["L", "C", "R"].forEach((location, index) => {
//         rows.push(
//           new TableRow({
//             cantSplit: true,
//             children: [
//               subCell(
//                 index === 0 ? "Second row of seats" : "",
//                 widths[0],
//                 {
//                   verticalMerge:
//                     index === 0
//                       ? VerticalMergeType.RESTART
//                       : VerticalMergeType.CONTINUE,
//                 }
//               ),
//               subCell(location, widths[1]),
//               subCell("", widths[2]),
//               subCell("", widths[3]),
//               subCell("", widths[4]),
//             ],
//           })
//         );
//       });

//       // Footnote row
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             subCell(
//               "The table may be extended as necessary for vehicles with more than two rows of seats or where there are more than three seats across the width of the vehicle.\n*(L = left-hand side, R = right-hand side, C = Centre)",
//               8800,
//               {
//                 columnSpan: 5,
//               }
//             ),
//           ],
//         })
//       );

//       return new Table({
//         width: {
//           size: 8800,
//           type: WidthType.DXA,
//         },
//         columnWidths: widths,
//         rows,
//       });
//     };


//     // Main B28.3.1 row with nested table
//     const createB2831Row = (row) =>
//       new TableRow({
//         cantSplit: false,
//         children: [
//           gridCell(row["Clause No."] || "B28.3.1", 1200, true),

//           new TableCell({
//             columnSpan: 6,
//             width: {
//               size: 8800,
//               type: WidthType.DXA,
//             },
//             borders,
//             margins: {
//               top: 60,
//               bottom: 60,
//               left: 100,
//               right: 100,
//             },
//             children: [
//               new Paragraph({
//                 spacing: {
//                   before: 0,
//                   after: 100,
//                 },
//                 children: [
//                   new TextRun({
//                     text: cleanWordText(row["Description"] || ""),
//                     size: 22,
//                     font: FONT_NAME,
//                     size: BODY_FONT_SIZE,
//                   }),
//                 ],
//               }),

//               createB2831Table(),
//               new Paragraph({
//                 children: [],
//               }),
//             ],
//           }),
//         ],
//       });


//     const createB461Row = (row) => {
//       const groups = row.__b461Groups || [];

//       const innerWidths = [1600, 1440, 1440, 1440, 1440, 1440];

//       // Creates cells only for the INNER B46.1 table.
//       const b461Cell = (text, width, bold = false, columnSpan = 1) =>
//         new TableCell({
//           width: {
//             size: width,
//             type: WidthType.DXA,
//           },
//           columnSpan,
//           borders,
//           margins: {
//             top: 60,
//             bottom: 60,
//             left: 100,
//             right: 100,
//           },
//           verticalAlign: "center",
//           children: [
//             new Paragraph({
//               spacing: {
//                 before: 0,
//                 after: 100,
//               },
//               children: [
//                 new TextRun({
//                   text: cleanWordText(text || ""),
//                   bold,
//                   font: "Times New Roman",
//                   size: 22,
//                   font: FONT_NAME,
//                   size: BODY_FONT_SIZE,
//                 }),
//               ],
//             }),
//           ],
//         });

//       const innerRows = [
//         // Header row
//         new TableRow({
//           cantSplit: true,
//           children: [
//             b461Cell("Mass Group", innerWidths[0], true),
//             b461Cell(
//               "Seating Position (or other site)",
//               innerWidths.slice(1).reduce((a, b) => a + b, 0),
//               true,
//               5
//             ),
//           ],
//         }),

//         // Seating position headings
//         new TableRow({
//           cantSplit: true,
//           children: [
//             b461Cell("", innerWidths[0]),
//             b461Cell("Front Passenger", innerWidths[1], true),
//             b461Cell("Rear Outboard", innerWidths[2], true),
//             b461Cell("Rear Centre", innerWidths[3], true),
//             b461Cell("Intermediate Outboard", innerWidths[4], true),
//             b461Cell("Intermediate Centre", innerWidths[5], true),
//           ],
//         }),

//         // Group 0 to Group III
//         ...groups.map((group) =>
//           new TableRow({
//             cantSplit: true,
//             children: [
//               b461Cell(group.Description, innerWidths[0]),
//               b461Cell("", innerWidths[1]),
//               b461Cell("", innerWidths[2]),
//               b461Cell("", innerWidths[3]),
//               b461Cell("", innerWidths[4]),
//               b461Cell("", innerWidths[5]),
//             ],
//           })
//         ),
//       ];

//       // Create INNER table after its rows are ready.
//       const innerTable = new Table({
//         width: {
//           size: 8800,
//           type: WidthType.DXA,
//         },
//         columnWidths: innerWidths,
//         rows: innerRows,
//       });

//       // Return the OUTER B46.1 row.
//       return new TableRow({
//         cantSplit: false,
//         children: [
//           gridCell(row["Clause No."], 1200),
//           new TableCell({
//             width: {
//               size: 8800,
//               type: WidthType.DXA,
//             },
//             columnSpan: 6,
//             borders,
//             margins: {
//               top: 60,
//               bottom: 60,
//               left: 100,
//               right: 100,
//             },
//             verticalAlign: "center",
//             children: [
//               new Paragraph({
//                 spacing: {
//                   before: 0,
//                   after: 100,
//                 },
//                 children: [
//                   new TextRun({
//                     text: cleanWordText(row["Description"] || ""),
//                     font: "Times New Roman",
//                     size: 22,
//                     font: FONT_NAME,
//                     size: BODY_FONT_SIZE,
//                   }),
//                 ],
//               }),
//               innerTable,
//               new Paragraph({
//                 children: [],
//               }),
//             ],
//           }),
//         ],
//       });
//     };




//     const createB212Table = () => {
//       const rows = [];

//       // Heading row
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("Anchorage Position", 5740, {
//               columnSpan: 4,
//               bold: true,
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("Anchorage on (*)", 3060, {
//               columnSpan: 2,
//               bold: true,
//             }),
//           ],
//         })
//       );

//       // Vehicle Structure headings
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 5740, {
//               columnSpan: 4,
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Vehicle Structure", 820, {
//               bold: true,
//             }),
//             createB212Cell("Vehicle Structure", 2240, {
//               bold: true,
//             }),
//           ],
//         })
//       );

//       // Front - Right-hand seat
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("Front", 2450, {
//               bold: true,
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("Right-hand seat", 750, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("Lower anchorage", 1270),
//             createB212Cell("Outboard\nInboard", 1270, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//           ],
//         })
//       );

//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 2450, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 750, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Upper anchorage", 1270),
//             createB212Cell("", 1270, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//           ],
//         })
//       );

//       // Front - Middle seat
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 2450, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Middle seat", 750, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("Lower anchorage", 1270),
//             createB212Cell("Right\nLeft", 1270, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//           ],
//         })
//       );

//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 2450, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 750, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Lower anchorage", 1270),
//             createB212Cell("", 1270, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//           ],
//         })
//       );

//       // Front - Left-hand seat
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 2450, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Left-hand seat", 750, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("Lower anchorage", 1270),
//             createB212Cell("Outboard\nInboard", 1270, {
//               verticalMerge: VerticalMergeType.RESTART,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//           ],
//         })
//       );

//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("", 2450, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 750, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("Upper anchorage", 1270),
//             createB212Cell("", 1270, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 820, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//             createB212Cell("", 2240, {
//               verticalMerge: VerticalMergeType.CONTINUE,
//             }),
//           ],
//         })
//       );

//       // Rear
//       rows.push(
//         new TableRow({
//           cantSplit: true,
//           children: [
//             createB212Cell("Rear", 2450, {
//               bold: true,
//             }),
//             createB212Cell("", 750),
//             createB212Cell("", 1270),
//             createB212Cell("", 1270),
//             createB212Cell("", 820),
//             createB212Cell("", 2240),
//           ],
//         })
//       );

//       return new Table({
//         width: {
//           size: 8800,
//           type: WidthType.DXA,
//         },
//         columnWidths: [2450, 750, 1270, 1270, 820, 2240],
//         rows,
//       });
//     };





//     // Create ONE continuous table.
//     // Word will automatically manage page breaks.

//     const allTableRows = [
//       createTitleRow(),
//       createHeaderRow(),

//       ...groupedRows.flatMap((row) => {
//         const clause = normalizeClause(row["Clause No."]);

//         if (clause === "B4.7.1" || clause === "B 4.7.1") {
//           return [createDataRow(row), createB471SubheaderRow()];
//         }

//         if (clause === "B8.8") {
//           return [createDataRow(row), createB88SubheaderRow()];
//         }

//         if (clause === "B11.4.1.5" || clause === "B11.4.2.5") {
//           return [createDataRow(row), createLeftRightSubheaderRow()];
//         }

//         if (clause === "B22.1.6") {
//           return [createDataRow(row), createB2216SubheaderRow()];
//         }

//         if (clause === "B22.2.6") {
//           return [createDataRow(row), createB2226SubheaderRow()];
//         }

//         if (clause === "B28.3.1") {
//           return [createB2831Row(row)];
//         }

//         if (clause === "B46.1" || clause === "B 46.1") {
//           return [createB461Row(row)];
//         }

//         return [createDataRow(row)];
//       }),
//     ];

//     const mainTable = new Table({
//       width: {
//         size: totalTableWidth,
//         type: WidthType.DXA,
//       },
//       columnWidths,
//       rows: allTableRows,
//     });

//     const documentContent = [mainTable];

//     console.log("Total Form 3 rows:", allTableRows.length);
//     console.log("Using automatic Word pagination.");





//     const doc = new Document({
//       sections: [
//         {

//           properties: {
//             page: {
//               size: {
//                 width: 11906,
//                 height: 16838,
//               },
//               margin: {
//                 top: 900,
//                 bottom: 4800,
//                 left: 900,
//                 right: 900,
//                 footer: 500,
//               },
//             },
//           },


//           headers: {
//             default: new Header({
//               children: [
//                 new Paragraph({
//                   alignment: AlignmentType.CENTER,
//                   spacing: {
//                     before: 100,
//                     after: 200,
//                   },
//                   children: [
//                     new TextRun({
//                       text: "Table 3 of AIS-007 (Revision 5)",
//                       bold: true,
//                       size: 32,
//                       font: FONT_NAME,
//                       size: BODY_FONT_SIZE,
//                     }),
//                   ],
//                 }),
//               ],
//             }),
//           },

//           footers: {
//             default: new Footer({
//               children: [
//                 // Footer table cell helper
//                 new Table({
//                   width: {
//                     size: totalTableWidth,
//                     type: WidthType.DXA,
//                   },
//                   columnWidths: [3000, 4000, 3000],
//                   indent: {
//                     size: 0,
//                     type: WidthType.DXA,
//                   },
//                   rows: [
//                     // ROW 1
//                     new TableRow({
//                       cantSplit: true,
//                       children: [
//                         footerCell("Manufacturer", 3000),
//                         footerCell("Sheet No :", 4000),
//                         footerCell("Test Agency :", 3000),
//                       ],
//                     }),

//                     // ROW 2
//                     new TableRow({
//                       cantSplit: true,
//                       height: {
//                         value: 1400,
//                         rule: HeightRule.ATLEAST,
//                       },
//                       children: [
//                         footerCell("", 3000),
//                         footerCell("Document No:", 4000),
//                         footerCell("", 3000),
//                       ],
//                     }),

//                     // ROW 3
//                     new TableRow({
//                       cantSplit: true,
//                       children: [
//                         footerCell("Name:\nDesignation :", 3000),
//                         footerCell("Date :", 4000),
//                         footerCell("Name:\nDesignation :", 3000),
//                       ],
//                     }),
//                   ],
//                 }),

//                 // Page number below the red table
//                 new Paragraph({
//                   alignment: AlignmentType.RIGHT,
//                   spacing: {
//                     before: 200,
//                     after: 0,
//                   },
//                   children: [
//                     new TextRun({
//                       text: "Page | ",
//                       bold: true,
//                       color: "FF0000",
//                       size: 22,
//                     }),
//                     new TextRun({
//                       children: [PageNumber.CURRENT],
//                       bold: true,
//                       color: "FF0000",
//                       size: 22,
//                     }),
//                   ],
//                 }),
//               ],
//             }),
//           },

//           children: documentContent,
//         },
//       ],
//     });



//     const blob = await Packer.toBlob(doc);

//     console.log("Generated DOCX size:", blob.size, "bytes");
//     console.log("Expected data rows:", groupedRows.length);
//     console.log("Expected total table rows:", groupedRows.length + 1);

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");

//     link.href = url;
//     link.download = "Form3_Generated.docx";

//     document.body.appendChild(link);
//     link.click();
//     link.remove();

//     // Allow the browser to finish downloading before revoking the URL.
//     setTimeout(() => {
//       URL.revokeObjectURL(url);
//     }, 3000);

//     console.log("Form 3 download triggered successfully.");
//   } catch (error) {
//     console.error("Form 3 generation failed:", error);
//     throw error;
//   }
// };

// export default generateForm3;






import PizZip from "pizzip";

const WORD_NS =
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const XML_NS = "http://www.w3.org/XML/1998/namespace";

const TEMPLATE_URL = `${process.env.PUBLIC_URL}/template/Table3.docx`;

const VARIANTS = [
  { name: "base", cell: 2 },
  { name: "variant1", cell: 3 },
  { name: "variant2", cell: 4 },
  { name: "variant3", cell: 5 },
  { name: "variant4", cell: 6 },
];

const WEIGHT_CLAUSES = [
  "B2.1",
  "B2.1.1",
  "B2.1.2",
  "B2.1.3",
];

const normalizeClause = (value) =>
  String(value || "").replace(/\s+/g, "").toUpperCase();

const cleanWordText = (value) =>
  String(value ?? "").replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,
    " "
  );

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

const getForm3FieldConfig = (
  fieldConfigs,
  subCategoryId,
  fieldName
) => {
  return fieldConfigs.find(
    (field) =>
      field?.subCategoryId === subCategoryId &&
      field?.name === fieldName
  ) || null;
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

  return text;
};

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

/**
 * Supports:
 * { data: ... }
 * { data: { data: ... } }
 * Direct form data.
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
    !data["vbd-1"] &&
    !data._clauseNumbers
  ) {
    data = data.data;
  }

  return data || {};
};

/**
 * Read the Base and Variant values from a backend field.
 *
 * Supports:
 * fieldName
 * fieldName_base
 * fieldName_variant1
 * fieldName_variant2
 * fieldName_variant3
 * fieldName_variant4
 */
const getVariantValues = (fields, fieldName) => {
  const baseValue =
    fields?.[fieldName] ??
    fields?.[`${fieldName}_base`];

  return {
    base: formatFieldValue(baseValue),
    variant1: formatFieldValue(
      fields?.[`${fieldName}_variant1`]
    ),
    variant2: formatFieldValue(
      fields?.[`${fieldName}_variant2`]
    ),
    variant3: formatFieldValue(
      fields?.[`${fieldName}_variant3`]
    ),
    variant4: formatFieldValue(
      fields?.[`${fieldName}_variant4`]
    ),
  };
};

/**
 * Read the backend values and map them to their T3 clauses.
 *
 * Uses the existing backend structure:
 *
 * formData[subCategoryId][fieldName]
 *
 * formData._clauseNumbers[subCategoryId][fieldName]
 */
const buildClauseValues = (formData, fieldConfigs = []) => {
  const clauseValues = new Map();

  Object.entries(formData || {}).forEach(
    ([subCategoryId, fields]) => {
      if (
        subCategoryId === "_clauseNumbers" ||
        !fields ||
        typeof fields !== "object" ||
        Array.isArray(fields)
      ) {
        return;
      }

      const fieldMappings =
        formData?._clauseNumbers?.[subCategoryId] || {};

      Object.entries(fieldMappings).forEach(
        ([fieldName, mappings]) => {
          const t3Mappings = (
            Array.isArray(mappings) ? mappings : []
          ).filter((mapping) => {
            const tableId = String(
              mapping?.tableId || ""
            ).toUpperCase();

            return (
              tableId === "T3" ||
              tableId.startsWith("T3-")
            );
          });

          if (!t3Mappings.length) {
            return;
          }

          const fieldConfig = getForm3FieldConfig(
            fieldConfigs,
            subCategoryId,
            fieldName
          );


          const rawVariantValues = getVariantValues(
            fields,
            fieldName
          );

          const variantValues = {
            base: applyDynamicAffixes(
              rawVariantValues.base,
              fieldConfig
            ),
            variant1: applyDynamicAffixes(
              rawVariantValues.variant1,
              fieldConfig
            ),
            variant2: applyDynamicAffixes(
              rawVariantValues.variant2,
              fieldConfig
            ),
            variant3: applyDynamicAffixes(
              rawVariantValues.variant3,
              fieldConfig
            ),
            variant4: applyDynamicAffixes(
              rawVariantValues.variant4,
              fieldConfig
            ),
          };

          // Preserve the previous Form 3 behavior:
          // ordinary clause values use the Base value.
          // Variant values are separately populated in B2 rows.
          const baseValue = variantValues.base;

          if (!baseValue) {
            // Keep variant-only data available for B2 rows.
            const hasVariantValue = Object.values(
              variantValues
            ).some(Boolean);

            if (!hasVariantValue) {
              return;
            }
          }

          t3Mappings.forEach((mapping) => {
            const clause = normalizeClause(
              mapping.clauseNumber
            );

            if (!clause) {
              return;
            }

            if (!clauseValues.has(clause)) {
              clauseValues.set(clause, []);
            }

            clauseValues.get(clause).push({
              base: baseValue,
              variants: variantValues,
              fieldName,
            });
          });
        }
      );
    }
  );

  return clauseValues;
};

/**
 * Extract clause number from the first physical cell
 * of an official Table 3 row.
 */
const getRowClause = (row) => {
  const cells = getChildren(row, "tc");

  if (!cells.length) {
    return "";
  }

  const firstCellText = getCellText(cells[0]);

  const match = firstCellText.match(
    /B\s*\d+(?:\.\d+)*/i
  );

  return match ? normalizeClause(match[0]) : "";
};

/**
 * Create a Word run while retaining the existing run formatting.
 */
const createTextRun = (
  xmlDocument,
  text,
  existingRun
) => {
  const run = xmlDocument.createElementNS(
    WORD_NS,
    "w:r"
  );

  if (existingRun) {
    const runProperties = getChildren(
      existingRun,
      "rPr"
    )[0];

    if (runProperties) {
      run.appendChild(runProperties.cloneNode(true));
    }
  }

  const lines = cleanWordText(text).split("\n");

  lines.forEach((line, index) => {
    if (index > 0) {
      run.appendChild(
        xmlDocument.createElementNS(
          WORD_NS,
          "w:br"
        )
      );
    }

    const textNode = xmlDocument.createElementNS(
      WORD_NS,
      "w:t"
    );

    textNode.setAttributeNS(
      XML_NS,
      "xml:space",
      "preserve"
    );

    textNode.textContent = line;

    run.appendChild(textNode);
  });

  return run;
};

/**
 * Replace the text inside an existing blank cell.
 *
 * Existing paragraph properties and run formatting are preserved.
 */
const setCellText = (xmlDocument, cell, value) => {
  const textValue = formatFieldValue(value);

  if (!textValue) {
    return;
  }

  let paragraphs = getChildren(cell, "p");

  if (!paragraphs.length) {
    const paragraph = xmlDocument.createElementNS(
      WORD_NS,
      "w:p"
    );

    cell.appendChild(paragraph);
    paragraphs = [paragraph];
  }

  const paragraph = paragraphs[0];

  const existingRuns = getChildren(
    paragraph,
    "r"
  );

  const existingRun = existingRuns[0] || null;

  // Preserve the existing paragraph formatting.
  // Remove only its old runs.
  existingRuns.forEach((run) => {
    paragraph.removeChild(run);
  });

  paragraph.appendChild(
    createTextRun(
      xmlDocument,
      textValue,
      existingRun
    )
  );
};

/**
 * Some official Table 3 rows have only two cells:
 * clause number + description.
 *
 * Do not replace their description. Add the saved value
 * as a new paragraph after the existing content.
 */
const appendCellText = (
  xmlDocument,
  cell,
  value
) => {
  const textValue = formatFieldValue(value);

  if (!textValue) {
    return;
  }

  const paragraph = xmlDocument.createElementNS(
    WORD_NS,
    "w:p"
  );

  const existingParagraph = getChildren(
    cell,
    "p"
  )[0];

  if (existingParagraph) {
    const paragraphProperties = getChildren(
      existingParagraph,
      "pPr"
    )[0];

    if (paragraphProperties) {
      paragraph.appendChild(
        paragraphProperties.cloneNode(true)
      );
    }
  }

  const existingRun = existingParagraph
    ? getChildren(existingParagraph, "r")[0]
    : null;

  paragraph.appendChild(
    createTextRun(
      xmlDocument,
      textValue,
      existingRun
    )
  );

  cell.appendChild(paragraph);
};

/**
 * Get the first available value for a particular variant.
 * This preserves the previous generator's behavior when
 * multiple backend fields map to the same clause.
 */
const getClauseVariantValue = (
  mappedValues,
  variantName
) => {
  for (const item of mappedValues || []) {
    const value = item?.variants?.[variantName];

    if (value) {
      return value;
    }
  }

  return "";
};

/**
 * Populate B2.1 through B2.1.3.
 *
 * Official Table 3 layout:
 * 0 = Clause
 * 1 = Description
 * 2 = Base
 * 3 = Variant 1
 * 4 = Variant 2
 * 5 = Variant 3
 * 6 = Variant 4
 */
const populateWeightRow = (
  xmlDocument,
  cells,
  mappedValues
) => {
  VARIANTS.forEach((variant) => {
    const targetCell = cells[variant.cell];

    if (!targetCell) {
      return;
    }

    const value = getClauseVariantValue(
      mappedValues,
      variant.name
    );

    if (value) {
      setCellText(
        xmlDocument,
        targetCell,
        value
      );
    }
  });
};

/**
 * Populate a normal Form 3 row.
 *
 * The final physical cell is the Value column.
 * If the row has only two cells, preserve its description
 * and append the saved value instead.
 */
const populateNormalRow = (
  xmlDocument,
  cells,
  mappedValues
) => {
  const values = [
    ...new Set(
      (mappedValues || [])
        .map((item) => item.base)
        .filter(Boolean)
    ),
  ];

  const value = values.join("\n");

  if (!value) {
    return;
  }

  const targetCell = cells[cells.length - 1];

  if (!targetCell) {
    return;
  }

  if (cells.length === 2) {
    appendCellText(
      xmlDocument,
      targetCell,
      value
    );
  } else {
    setCellText(
      xmlDocument,
      targetCell,
      value
    );
  }
};

/**
 * Find the official Table 3 main table.
 */
const findMainTable = (xmlDocument) => {
  const tables = Array.from(
    xmlDocument.getElementsByTagNameNS(
      WORD_NS,
      "tbl"
    )
  );

  for (const table of tables) {
    const rows = getChildren(table, "tr");

    if (rows.length < 100) {
      continue;
    }

    const hasClauseHeader = rows.some((row) => {
      const cells = getChildren(row, "tc");

      return cells.some((cell) =>
        getCellText(cell)
          .toLowerCase()
          .includes("clause no.")
      );
    });

    if (hasClauseHeader) {
      return table;
    }
  }

  return null;
};

/**
 * Populate the official Table 3 DOCX template.
 */
const generateForm3 = async (
  formData,
  submissionId,
  fieldConfigs = []
) => {
  try {
    if (!formData) {
      throw new Error("Form 3 data is empty.");
    }

    const data = normalizeFormData(formData);

    console.log(
      "[FORM 3] Backend data received:",
      data
    );

    // 1. Load the original official Table 3 DOCX.
    const response = await fetch(TEMPLATE_URL);

    if (!response.ok) {
      throw new Error(
        `Failed to load Table 3 template: ${response.status}`
      );
    }

    const content = await response.arrayBuffer();

    const zip = new PizZip(content);

    // 2. Read the existing Word document XML.
    const documentFile = zip.file(
      "word/document.xml"
    );

    if (!documentFile) {
      throw new Error(
        "Table 3 Word document XML not found."
      );
    }

    const parser = new DOMParser();

    const xmlDocument = parser.parseFromString(
      documentFile.asText(),
      "application/xml"
    );

    if (
      xmlDocument.getElementsByTagName(
        "parsererror"
      ).length
    ) {
      throw new Error(
        "Unable to parse Table 3 Word document XML."
      );
    }

    // 3. Find the official main table.
    const table = findMainTable(xmlDocument);

    if (!table) {
      throw new Error(
        "Official Table 3 main table not found."
      );
    }

    const rows = getChildren(table, "tr");

    console.log(
      "[FORM 3] Official template rows:",
      rows.length
    );

    // 4. Build backend values by clause number.
    const clauseValues = buildClauseValues(data, fieldConfigs);

    console.log(
      "[FORM 3] Mapped clause numbers:",
      Array.from(clauseValues.keys())
    );

    // 5. Populate existing official template rows.
    const populatedClauses = new Set();

    rows.forEach((row) => {
      const clause = getRowClause(row);

      if (!clause) {
        return;
      }

      const mappedValues = clauseValues.get(clause);

      if (!mappedValues?.length) {
        return;
      }

      const cells = getChildren(row, "tc");

      if (!cells.length) {
        return;
      }

      // B2.1 through B2.1.3:
      // Populate Base and Variant 1–4 separately.
      if (WEIGHT_CLAUSES.includes(clause)) {
        populateWeightRow(
          xmlDocument,
          cells,
          mappedValues
        );

        populatedClauses.add(clause);

        return;
      }

      // B2.0 is a heading row, not a data row.
      if (clause === "B2.0") {
        return;
      }

      // All other clauses:
      // Populate the existing Value cell.
      // Two-cell rows retain their description and append the value.
      populateNormalRow(
        xmlDocument,
        cells,
        mappedValues
      );

      populatedClauses.add(clause);
    });

    // 6. Report mappings that did not match a template row.
    const unmatchedClauses = Array.from(
      clauseValues.keys()
    ).filter(
      (clause) => !populatedClauses.has(clause)
    );

    if (unmatchedClauses.length) {
      console.warn(
        "[FORM 3] Clauses not populated:",
        unmatchedClauses
      );
    }

    console.log(
      "[FORM 3] Populated clauses:",
      Array.from(populatedClauses)
    );

    // 7. Replace only document.xml.
    // All other official DOCX parts remain unchanged.
    const serializer = new XMLSerializer();

    zip.file(
      "word/document.xml",
      serializer.serializeToString(xmlDocument)
    );

    // 8. Generate the completed DOCX.
    const output = zip.generate({
      type: "blob",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    // 9. Download.
    const url = window.URL.createObjectURL(output);

    const link = document.createElement("a");

    link.href = url;
    link.download = `Table3-${submissionId || "document"}.docx`;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);

    window.setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 3000);

    console.log(
      "[FORM 3] Official Table 3 generated successfully."
    );
  } catch (error) {
    console.error(
      "[FORM 3] Generation error:",
      error
    );

    throw error;
  }
};

export default generateForm3;
