
// import React, { useEffect, useState, useCallback } from "react";
// import generateForm2 from "../../generator/form2Generator";
// import generateForm3 from "../../generator/form3Generator";
// interface BusDocumentCardsProps {
//   submissionId: string;
//   progressByForm?: Record<string, number>;
// }

// const BUS_FORMS = [
//   { id: "form2", name: "Form 2" },
//   { id: "form3", name: "Form 3" },
//   { id: "form5", name: "Form 5" },
//   { id: "form6", name: "Form 6" },
//   { id: "form7c", name: "Form 7C" },
//   { id: "form8", name: "Form 8" },
//   { id: "form11", name: "Form 11" },
//   { id: "form13", name: "Form 13" },
//   { id: "form22p2", name: "Form 22 P2" },
//   { id: "form22p1", name: "Form 22 P1" },
//   { id: "t22b", name: "T22B" },
//   { id: "t22c", name: "T22C" },
//   { id: "t22d", name: "T22D" },
// ];
// const API_URL = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

// const getAuthToken = (): string => {
//   try {
//     const persistedRoot = localStorage.getItem("persist:root");

//     if (!persistedRoot) return "";

//     const root = JSON.parse(persistedRoot);
//     const loginCredential = JSON.parse(
//       root.loginCredential || "{}"
//     );

//     return (
//       loginCredential.token ||
//       loginCredential.accessToken ||
//       ""
//     );
//   } catch (error) {
//     console.error("Unable to read authentication token:", error);
//     return "";
//   }
// };
// const FORM_TABLE_MAP: Record<string, string> = {
//   form2: "T2",
//   form3: "T3",
//   form5: "T5",
//   form6: "T6",
//   form7c: "T7C",
//   form8: "T8",
//   form11: "T11",
//   form13: "T13",
//   form22p2: "T22",
//   form22p1: "T22P1",
//   t22b: "T22B",
//   t22c: "T22C",
//   t22d: "T22D",
// };

// const BusDocumentCards: React.FC<BusDocumentCardsProps> = ({
//   submissionId,
// }) => {
//   const [progressByForm, setProgressByForm] = useState<
//     Record<string, number>
//   >({});

//   const fetchFormProgress = useCallback(async () => {
//     if (!submissionId) return;

//     try {
//       const token = getAuthToken();

//       if (!token) {
//         console.error("Authentication token is missing");
//         return;
//       }

//       const response = await fetch(
//         `${API_URL}/bus/submissions/${submissionId}`,
//         {
//           method: "GET",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         }
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           result.message || "Failed to fetch completion percentage"
//         );
//       }

//       const submission = result.data?.data ?? result.data;
//       const tables = submission?.tables || {};

//       const updatedProgress: Record<string, number> = {};

//       Object.entries(FORM_TABLE_MAP).forEach(([formId, tableKey]) => {
//         updatedProgress[formId] = Math.max(
//           0,
//           Math.min(
//             100,
//             Number(tables[tableKey]?.completionPercentage ?? 0)
//           )
//         );
//       });

//       setProgressByForm(updatedProgress);

//       console.log("Updated form progress:", updatedProgress);
//     } catch (error) {
//       console.error("Error fetching form progress:", error);
//     }
//   }, [submissionId]);

//   useEffect(() => {
//     void fetchFormProgress();
//   }, [fetchFormProgress]);

//   useEffect(() => {
//     window.addEventListener("focus", fetchFormProgress);

//     return () => {
//       window.removeEventListener("focus", fetchFormProgress);
//     };
//   }, [fetchFormProgress]);

//   return (
//     <section style={{ marginTop: "65px", width: "100%" }}>


//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
//           gap: "30px 18px",
//         }}
//       >
//         {BUS_FORMS.map((form) => {
//           const progress = Math.max(
//             0,
//             Math.min(100, progressByForm[form.id] ?? 0)
//           );

//           const handleDownload = async (form: (typeof BUS_FORMS)[number]) => {
//             if (form.id !== "form2" && form.id !== "form3") return;

//             try {
//               const token = getAuthToken();

//               if (!token) {
//                 alert("Authentication required. Please sign in again.");
//                 return;
//               }

//               if (!submissionId) {
//                 alert("Submission ID is missing.");
//                 return;
//               }

//               // Select API endpoint according to the form
//               const tableNumber = form.id === "form2" ? "table2" : "table3";
//               const url = `${API_URL}/bus/${tableNumber}/${submissionId}`;

//               console.log("Downloading:", form.name);
//               console.log("API URL:", url);

//               const response = await fetch(url, {
//                 method: "GET",
//                 headers: {
//                   Authorization: `Bearer ${token}`,
//                   "Content-Type": "application/json",
//                 },
//               });

//               const responseText = await response.text();

//               let result;

//               try {
//                 result = JSON.parse(responseText);
//               } catch {
//                 throw new Error("Backend returned an invalid JSON response.");
//               }

//               let formData: Record<string, any> = {};

//               if (response.ok) {
//                 const fetchedData = result.data?.data ?? result.data;

//                 if (
//                   fetchedData &&
//                   typeof fetchedData === "object" &&
//                   !Array.isArray(fetchedData)
//                 ) {
//                   formData = fetchedData;
//                 }
//               } else if (form.id === "form3" && response.status === 404) {
//                 console.warn(
//                   "Table 3 record not found. Generating blank Form 3 template."
//                 );

//                 formData = {};
//               } else {
//                 throw new Error(
//                   result.message || `API failed: ${response.status}`
//                 );
//               }

//               console.log("========== FORM 2 DOWNLOAD DEBUG ==========");

//               console.log(
//                 "Complete API response:",
//                 JSON.stringify(result, null, 2)
//               );

//               console.log(
//                 "Data passed to generator:",
//                 JSON.stringify(formData, null, 2)
//               );

//               console.log("Technology fields:", {
//                 regenerativeBraking:
//                   formData?.["vbd-1"]?.regenerativeBraking,

//                 startStopSystem:
//                   formData?.["vbd-1"]?.startStopSystem,

//                 tyrePressureMonitoringSystem:
//                   formData?.["vbd-1"]?.tyrePressureMonitoringSystem,

//                 sixOrMoreSpeedTransmission:
//                   formData?.["vbd-1"]?.sixOrMoreSpeedTransmission,

//                 anyOtherTechnology:
//                   formData?.["vbd-1"]?.anyOtherTechnology,
//               });

//               console.log("Available top-level keys:", Object.keys(formData || {}));

//               console.log("===========================================");

//               // Generate the selected document
//               // Generate the selected document using backend data
//               if (form.id === "form2") {
//                 await generateForm2(formData, submissionId);
//               } else if (form.id === "form3") {
//                 await generateForm3(formData, submissionId);
//               }

//               console.log(`${form.name} download triggered`);

//             } catch (error) {
//               console.error(`${form.name} download failed:`, error);

//               alert(
//                 error instanceof Error
//                   ? error.message
//                   : `Unable to generate ${form.name}. Please try again.`
//               );
//             }
//           };

//           return (
//             <div
//               key={form.id}
//               style={{
//                 position: "relative",
//                 minWidth: 0,
//               }}
//             >
//               <h3
//                 style={{
//                   textAlign: "center",
//                   fontSize: "16px",
//                   fontWeight: 700,
//                   color: "#111827",
//                   marginBottom: "12px",
//                 }}
//               >
//                 {form.name}
//               </h3>

//               <div
//                 style={{
//                   position: "relative",
//                   height: "100px",
//                   borderRadius: "10px",
//                   backgroundColor: "#dedede",
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                   overflow: "visible",
//                 }}
//               >

//                 <div
//                   style={{
//                     position: "absolute",
//                     inset: "8px",
//                     display: "flex",
//                     gap: "5px",
//                     overflow: "hidden",
//                   }}
//                 >
//                   {Array.from({ length: 10 }).map((_, index) => (
//                     <div
//                       key={index}
//                       style={{
//                         flex: 1,
//                         backgroundColor:
//                           progress === 0
//                             ? "#d1d5db"
//                             : progress === 100
//                               ? "#80bf20"
//                               : "#08718a",
//                         transition: "background-color 0.3s ease",
//                       }}
//                     />
//                   ))}
//                 </div>


//                 <span
//                   style={{
//                     position: "relative",
//                     fontSize: "20px",
//                     fontWeight: 500,
//                     color: "#111111",
//                   }}
//                 >
//                   {progress} %
//                 </span>



//                 <button
//                   type="button"
//                   disabled={form.id !== "form2" && form.id !== "form3"}
//                   onClick={() => void handleDownload(form)}
//                   title={
//                     form.id === "form2"
//                       ? "Download Form 2"
//                       : "Coming soon"
//                   }
//                   style={{
//                     position: "absolute",
//                     top: "-12px",
//                     left: "-7px",
//                     width: "34px",
//                     height: "34px",
//                     borderRadius: "50%",
//                     border: "3px solid white",
//                     backgroundColor:
//                       form.id === "form2" || form.id === "form3"
//                         ? "#f47721"
//                         : "#cccccc",
//                     color: "#ffffff",
//                     fontSize: "19px",
//                     cursor:
//                       form.id === "form2" || form.id === "form3"
//                         ? "pointer"
//                         : "not-allowed",
//                   }}
//                 >
//                   �
//                 </button>
//               </div>

//               {/* <div
//                 style={{
//                   marginTop: "18px",
//                   fontSize: "14px",
//                   fontWeight: 600,
//                   color: "#111827",
//                   textAlign: "center",
//                 }}
//               >
//                 {progress === 100
//                   ? "Document Ready"
//                   : "Document Progress"}
//               </div> */}


//             </div>
//           );
//         })}
//       </div>
//     </section>
//   );
// };

// export default BusDocumentCards;



import { tr } from "date-fns/locale";
import React, { useEffect, useState, useCallback } from "react";

interface BusDocumentCardsProps {
  submissionId: string;
  progressByForm?: Record<string, number>;
}

/* -------------------------------------------------------------------------- */
/* DOCUMENT CONFIGURATION                                                      */
/* -------------------------------------------------------------------------- */

interface BusForm {
  id: string;
  name: string;
  documentKey: string;
  fileName: string;
  isDownloadEnabled: boolean;
}

const BUS_FORMS: BusForm[] = [
  {
    id: "form2",
    name: "Table 2",
    documentKey: "table2",
    fileName: "Table 2.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form3",
    name: "Table 3",
    documentKey: "table3",
    fileName: "Table 3.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form5",
    name: "Table 5",
    documentKey: "table5",
    fileName: "Table 5.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form6",
    name: "Table 6",
    documentKey: "table6",
    fileName: "Table 6.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form7c",
    name: "Table 7C",
    documentKey: "table7C",
    fileName: "Table 7C.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form8",
    name: "Table 8",
    documentKey: "table8",
    fileName: "Table 8.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form11",
    name: "Table 11",
    documentKey: "table11",
    fileName: "Table 11.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form13",
    name: "Table 13",
    documentKey: "table13",
    fileName: "Table 13.docx",
    isDownloadEnabled: true,
  },
  {
    id: "form22p2",
    name: "Table 22 P2",
    documentKey: "table22Part2",
    fileName: "Table 22 (Part 2).docx",
    isDownloadEnabled: true,
  },
  {
    id: "form22p1",
    name: "Table 22 P1",
    documentKey: "table22Part1",
    fileName: "Table 22 (Part 1).docx",
    isDownloadEnabled: true,
  },
  {
    id: "t22b",
    name: "Table 22B",
    documentKey: "table22B",
    fileName: "Table 22B.docx",
    isDownloadEnabled: true,
  },
  {
    id: "t22c",
    name: "Table 22C",
    documentKey: "table22C",
    fileName: "Table 22C.docx",
    isDownloadEnabled: true,
  },
  {
    id: "t22d",
    name: "Table 22D",
    documentKey: "table22D",
    fileName: "Table 22D.docx",
    isDownloadEnabled: true,
  },
];

/* -------------------------------------------------------------------------- */
/* API CONFIGURATION                                                          */
/* -------------------------------------------------------------------------- */

const API_URL = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

/* -------------------------------------------------------------------------- */
/* TABLE PROGRESS MAP                                                         */
/* -------------------------------------------------------------------------- */

const FORM_TABLE_MAP: Record<string, string> = {
  form2: "T2",
  form3: "T3",
  form5: "T5",
  form6: "T6",
  form7c: "T7C",
  form8: "T8",
  form11: "T11",
  form13: "T13",
  form22p2: "T22P2",
  form22p1: "T22P1",
  t22b: "T22B",
  t22c: "T22C",
  t22d: "T22D",
};

/* -------------------------------------------------------------------------- */
/* GET AUTHENTICATION TOKEN                                                   */
/* -------------------------------------------------------------------------- */

const getAuthToken = (): string => {
  try {
    const persistedRoot = localStorage.getItem("persist:root");

    if (persistedRoot) {
      const root = JSON.parse(persistedRoot);

      let loginCredential = root?.loginCredential;

      if (typeof loginCredential === "string") {
        try {
          loginCredential = JSON.parse(loginCredential);
        } catch {
          loginCredential = null;
        }
      }

      const token =
        loginCredential?.token ||
        loginCredential?.accessToken ||
        loginCredential?.userData?.token ||
        loginCredential?.user?.token ||
        root?.token ||
        root?.accessToken;

      if (typeof token === "string" && token.trim()) {
        return token.trim();
      }
    }
  } catch (error) {
    console.error("Unable to read authentication token:", error);
  }

  return localStorage.getItem("token")?.trim() || "";
};

/* -------------------------------------------------------------------------- */
/* GET ERROR MESSAGE FROM API                                                 */
/* -------------------------------------------------------------------------- */

const getApiErrorMessage = async (response: Response): Promise<string> => {
  try {
    const data = await response.json();

    return (
      data?.message ||
      data?.error ||
      `Download failed. HTTP ${response.status}.`
    );
  } catch {
    return `Download failed. HTTP ${response.status}.`;
  }
};

/* -------------------------------------------------------------------------- */
/* GET DOWNLOAD FILENAME FROM RESPONSE                                         */
/* -------------------------------------------------------------------------- */

const getDownloadFilename = (
  response: Response,
  fallbackFilename: string,
): string => {
  const disposition = response.headers.get("Content-Disposition");

  if (!disposition) {
    return fallbackFilename;
  }

  /*
   * Supports:
   *
   * filename="Table 2.docx"
   *
   * filename*=UTF-8''Table%202.docx
   */

  const encodedFilenameMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);

  if (encodedFilenameMatch?.[1]) {
    try {
      return decodeURIComponent(encodedFilenameMatch[1].trim());
    } catch {
      return encodedFilenameMatch[1].trim();
    }
  }

  const filenameMatch = disposition.match(/filename="?([^";]+)"?/i);

  if (filenameMatch?.[1]) {
    return filenameMatch[1].trim();
  }

  return fallbackFilename;
};

/* -------------------------------------------------------------------------- */
/* DOWNLOAD DOCX FILE                                                         */
/* -------------------------------------------------------------------------- */

const downloadBlob = (blob: Blob, fileName: string): void => {
  const objectUrl = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = fileName;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(objectUrl);
};

/* -------------------------------------------------------------------------- */
/* COMPONENT                                                                  */
/* -------------------------------------------------------------------------- */

const BusDocumentCards: React.FC<BusDocumentCardsProps> = ({
  submissionId,
}) => {
  const [progressByForm, setProgressByForm] = useState<Record<string, number>>(
    {},
  );

  const [downloadingDocument, setDownloadingDocument] = useState<string | null>(
    null,
  );

  const [downloadError, setDownloadError] = useState("");

  /* ------------------------------------------------------------------------ */
  /* FETCH TABLE PROGRESS                                                     */
  /* ------------------------------------------------------------------------ */

  const fetchFormProgress = useCallback(async () => {
    if (!submissionId) return;

    try {
      const token = getAuthToken();

      if (!token) {
        console.error("Authentication token is missing");
        return;
      }

      const response = await fetch(
        `${API_URL}/bus/submissions/${submissionId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch completion percentage.",
        );
      }

      const submission = result.data?.data ?? result.data;

      const tables = submission?.tables || {};

      const updatedProgress: Record<string, number> = {};

      Object.entries(FORM_TABLE_MAP).forEach(([formId, tableKey]) => {
        updatedProgress[formId] = Math.max(
          0,
          Math.min(100, Number(tables[tableKey]?.completionPercentage ?? 0)),
        );
      });

      setProgressByForm(updatedProgress);

      console.log("Updated form progress:", updatedProgress);
    } catch (error) {
      console.error("Error fetching form progress:", error);
    }
  }, [submissionId]);

  /* ------------------------------------------------------------------------ */
  /* INITIAL PROGRESS LOAD                                                    */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    void fetchFormProgress();
  }, [fetchFormProgress]);

  /* ------------------------------------------------------------------------ */
  /* REFRESH PROGRESS WHEN WINDOW GETS FOCUS                                  */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const handleFocus = () => {
      void fetchFormProgress();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchFormProgress]);

  /* ------------------------------------------------------------------------ */
  /* DOWNLOAD SELECTED DOCX                                                   */
  /* ------------------------------------------------------------------------ */

  const handleDownload = async (form: BusForm): Promise<void> => {
    if (downloadingDocument) {
      return;
    }

    try {
      setDownloadError("");

      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication required. Please sign in again.");
      }

      if (!submissionId) {
        throw new Error("Submission ID is missing.");
      }

      setDownloadingDocument(form.id);

      /*
       * Backend route:
       *
       * GET /api/bus-documents/:id/documents/:tableName
       *
       * Only the selected document is downloaded.
       */

      const url =
        `${API_URL}/bus-documents/` +
        `${submissionId}/documents/` +
        `${form.documentKey}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        },
      });

      if (!response.ok) {
        const errorMessage = await getApiErrorMessage(response);

        throw new Error(errorMessage);
      }

      /*
       * Backend returns a DOCX binary.
       */

      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error("The downloaded document is empty.");
      }

      /*
       * Read filename from Content-Disposition.
       */

      const fileName = getDownloadFilename(response, form.fileName);

      /*
       * Trigger browser download.
       */

      downloadBlob(blob, fileName);

      console.log(`${form.name} downloaded successfully.`);
    } catch (error) {
      console.error(`${form.name} download failed:`, error);

      const message =
        error instanceof Error
          ? error.message
          : `Unable to download ${form.name}.`;

      setDownloadError(message);

      window.alert(message);
    } finally {
      setDownloadingDocument(null);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* RENDER                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <section
      style={{
        marginTop: "65px",
        width: "100%",
      }}
    >
      <h2
        style={{
          fontSize: "22px",
          fontWeight: 600,
          color: "#111827",
          marginBottom: "28px",
        }}
      >
        Table Documents
      </h2>

      {/* Download Error */}

      {downloadError && (
        <div
          role="alert"
          style={{
            marginBottom: "20px",
            padding: "12px 16px",
            borderRadius: "8px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            fontSize: "14px",
          }}
        >
          {downloadError}
        </div>
      )}

      {/* Document Cards */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          gap: "30px 18px",
        }}
      >
        {BUS_FORMS.map((form) => {
          const progress = Math.max(
            0,
            Math.min(100, progressByForm[form.id] ?? 0),
          );

          const isDownloading = downloadingDocument === form.id;


          return (
            <div
              key={form.id}
              style={{
                position: "relative",
                minWidth: 0,
              }}
            >
              <h3
                style={{
                  textAlign: "center",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#111827",
                  marginBottom: "12px",
                }}
              >
                {form.name}
              </h3>

              <div
                style={{
                  position: "relative",
                  height: "100px",
                  borderRadius: "10px",
                  backgroundColor: "#dedede",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "visible",
                }}
              >
                {/* Progress Bars */}

                <div
                  style={{
                    position: "absolute",
                    inset: "8px",
                    display: "flex",
                    gap: "5px",
                    overflow: "hidden",
                    borderRadius: "4px",
                  }}
                >
                  {Array.from({ length: 10 }).map((_, index) => {
                    const segmentProgress = (index + 1) * 10;

                    const isFilled = progress >= segmentProgress;

                    return (
                      <div
                        key={index}
                        style={{
                          flex: 1,
                          backgroundColor: isFilled
                            ? progress === 100
                              ? "#80bf20"
                              : "#08718a"
                            : "#d1d5db",
                          transition: "background-color 0.3s ease",
                        }}
                      />
                    );
                  })}
                </div>

                {/* Progress Percentage */}

                <span
                  style={{
                    position: "relative",
                    fontSize: "20px",
                    fontWeight: 500,
                    color: "#111111",
                  }}
                >
                  {progress} %
                </span>


                {/* Download Button */}

                <button
                  type="button"
                  disabled={!form.isDownloadEnabled || isDownloading}
                  onClick={() => void handleDownload(form)}
                  title={
                    form.isDownloadEnabled
                      ? `Download ${form.name} Word document`
                      : `${form.name} download is coming soon`
                  }
                  aria-label={`Download ${form.name} Word document`}
                  style={{
                    position: "absolute",
                    top: "-12px",
                    left: "-7px",
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    border: "3px solid white",
                    backgroundColor: !form.isDownloadEnabled
                      ? "#cccccc"
                      : isDownloading
                        ? "#6da719"
                        : "#f47721",
                    color: "#ffffff",
                    fontSize: "19px",
                    cursor:
                      !form.isDownloadEnabled || isDownloading
                        ? "not-allowed"
                        : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 0,
                  }}
                >
                  {isDownloading ? "..." : "↓"}
                </button>

              </div>

              {/* Document Status */}

              {/* <div
                style={{
                  marginTop: "12px",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: progress === 100 ? "#65a30d" : "#64748b",
                  textAlign: "center",
                }}
              >
                {isDownloading
                  ? "Downloading..."
                  : progress === 100
                    ? "Completed"
                    : "Progress"}
              </div> */}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BusDocumentCards;