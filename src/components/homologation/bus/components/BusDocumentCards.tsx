import React, { useEffect, useState, useCallback } from "react";

interface BusDocumentCardsProps {
  submissionId: string;
}

/* -------------------------------------------------------------------------- */
/* DOCUMENT CONFIGURATION                                                     */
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
/* GET DOWNLOAD FILENAME                                                      */
/* -------------------------------------------------------------------------- */

const getDownloadFilename = (
  response: Response,
  fallbackFilename: string,
): string => {
  const disposition = response.headers.get("Content-Disposition");

  if (!disposition) {
    return fallbackFilename;
  }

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
/* PIE CHART COLORS                                                           */
/* -------------------------------------------------------------------------- */

const getProgressColor = (progress: number): string => {
  if (progress === 100) return "#16A34A";
  if (progress === 0) return "#EF4444";
  return "#F59E0B";
};

const getRemainingColor = (progress: number): string => {
  if (progress === 0) return "#FEE2E2";
  return "#E5E7EB";
};

/* -------------------------------------------------------------------------- */
/* PIE CHART COMPONENT                                                        */
/* -------------------------------------------------------------------------- */

interface ProgressPieChartProps {
  progress: number;
}

const ProgressPieChart: React.FC<ProgressPieChartProps> = ({ progress }) => {
  const safeProgress = Math.max(0, Math.min(100, progress));

  const progressColor = getProgressColor(safeProgress);
  const remainingColor = getRemainingColor(safeProgress);

  const fillAngle = safeProgress * 3.6;

  return (
    <div
      role="img"
      aria-label={`Completion ${safeProgress}%`}
      style={{
        width: "108px",
        height: "108px",
        borderRadius: "50%",
        background: `conic-gradient(
          ${progressColor} 0deg ${fillAngle}deg,
          ${remainingColor} ${fillAngle}deg 360deg
        )`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        transition: "background 0.5s ease",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "6px",
          borderRadius: "50%",
          background: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "#1E293B",
            letterSpacing: "-0.8px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {safeProgress}%
        </span>
      </div>
    </div>
  );
};
const DownloadIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
    <path d="M12 15V3" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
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
        const percentage = Number(tables[tableKey]?.completionPercentage ?? 0);

        updatedProgress[formId] = Math.max(
          0,
          Math.min(100, Number.isFinite(percentage) ? percentage : 0),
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
  /* REFRESH WHEN WINDOW GETS FOCUS                                           */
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

      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error("The downloaded document is empty.");
      }

      const fileName = getDownloadFilename(response, form.fileName);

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
    <section className="bus-documents-section">
      <style>
        {`
          .bus-documents-section {
            width: 100%;
            margin-top: 55px;
            font-family: inherit;
          }

          .bus-documents-heading {
            font-size: 23px;
            font-weight: 700;
            color: #172033;
            letter-spacing: -0.6px;
            margin: 0 0 28px;
          }

          .bus-documents-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 22px;
            align-items: stretch;
          }

          .bus-document-card {
            min-width: 0;
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 22px 16px 18px;
            background: #FFFFFF;
            border: 1px solid #E8ECF2;
            border-radius: 16px;
            box-shadow: 0 2px 8px rgba(15, 23, 42, 0.035);
            transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          }

          .bus-document-card:hover {
            transform: translateY(-4px);
            border-color: #F5C49F;
            box-shadow: 0 10px 25px rgba(15, 23, 42, 0.075);
          }

          .bus-document-name {
            font-size: 16px;
            font-weight: 700;
            color: #1E293B;
            text-align: center;
            margin: 0 0 22px;
            letter-spacing: -0.2px;
          }

          .bus-document-chart-container {
            position: relative;
            width: 138px;
            height: 138px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #F8FAFC;
            border: 1px solid #EEF1F5;
            border-radius: 15px;
          }

          .bus-document-download {
            position: absolute;
            top: -10px;
            left: -10px;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: 3px solid #FFFFFF;
            background: #F47721;
            color: #FFFFFF;
            font-size: 21px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            box-shadow: 0 3px 9px rgba(244, 119, 33, 0.28);
            transition: background 0.2s ease, transform 0.2s ease;
            z-index: 2;
          }
            .bus-download-spinner {
  width: 17px;
  height: 17px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #FFFFFF;
  border-radius: 50%;
  animation: bus-download-spin 0.7s linear infinite;
}

@keyframes bus-download-spin {
  to {
    transform: rotate(360deg);
  }
}

          .bus-document-download:hover:not(:disabled) {
            background: #E45F0B;
            transform: scale(1.08);
          }

          .bus-document-download:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .bus-document-download:focus-visible {
            outline: 3px solid rgba(244, 119, 33, 0.3);
            outline-offset: 3px;
          }

          .bus-document-status {
            margin-top: 15px;
            font-size: 12px;
            font-weight: 600;
            text-align: center;
            padding: 6px 13px;
            border-radius: 30px;
          }

          .bus-document-error {
            margin-bottom: 20px;
            padding: 12px 16px;
            border-radius: 9px;
            background: #FEF2F2;
            border: 1px solid #FECACA;
            color: #B91C1C;
            font-size: 13px;
          }

          @media (max-width: 600px) {
            .bus-documents-section {
              margin-top: 35px;
            }

            .bus-documents-heading {
              font-size: 21px;
              margin-bottom: 22px;
            }

            .bus-documents-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
            }

            .bus-document-card {
              padding: 19px 10px 16px;
              border-radius: 13px;
            }

            .bus-document-name {
              font-size: 14px;
              margin-bottom: 18px;
            }

            .bus-document-chart-container {
              width: 125px;
              height: 125px;
            }

            .bus-document-status {
              font-size: 11px;
            }
          }

          @media (max-width: 350px) {
            .bus-document-chart-container {
              width: 112px;
              height: 112px;
            }

            .bus-document-card {
              padding-left: 7px;
              padding-right: 7px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .bus-document-card,
            .bus-document-download {
              transition: none;
            }
          }
        `}
      </style>

      {/* HEADING */}

      <h2 className="bus-documents-heading">Table Documents</h2>

      {/* DOWNLOAD ERROR */}

      {downloadError && (
        <div className="bus-document-error" role="alert">
          {downloadError}
        </div>
      )}

      {/* DOCUMENT CARDS */}

      <div className="bus-documents-grid">
        {BUS_FORMS.map((form) => {
          const progress = Math.max(
            0,
            Math.min(100, progressByForm[form.id] ?? 0),
          );

          const isDownloading = downloadingDocument === form.id;

          const statusColor =
            progress === 100
              ? "#15803D"
              : progress === 0
                ? "#DC2626"
                : "#B45309";

          const statusBackground =
            progress === 100
              ? "#DCFCE7"
              : progress === 0
                ? "#FEE2E2"
                : "#FEF3C7";

          return (
            <div key={form.id} className="bus-document-card">
              {/* TABLE NAME */}

              <h3 className="bus-document-name">{form.name}</h3>

              {/* PROGRESS CHART */}

              <div className="bus-document-chart-container">
                <ProgressPieChart progress={progress} />

                {/* DOWNLOAD BUTTON */}

                <button
                  type="button"
                  className="bus-document-download"
                  disabled={!form.isDownloadEnabled || isDownloading}
                  onClick={() => void handleDownload(form)}
                  title={
                    form.isDownloadEnabled
                      ? `Download ${form.name} Word document`
                      : `${form.name} download is coming soon`
                  }
                  aria-label={`Download ${form.name} Word document`}
                >
                  {isDownloading ? (
                    <span className="bus-download-spinner" />
                  ) : (
                    <DownloadIcon />
                  )}
                </button>
              </div>

              {/* DOCUMENT STATUS */}

              <div
                className="bus-document-status"
                style={{
                  color: isDownloading ? "#2563EB" : statusColor,
                  backgroundColor: isDownloading ? "#DBEAFE" : statusBackground,
                }}
              >
                {isDownloading
                  ? "Downloading..."
                  : progress === 100
                    ? "Completed"
                    : progress === 0
                      ? "Not Started"
                      : "In Progress"}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BusDocumentCards;
