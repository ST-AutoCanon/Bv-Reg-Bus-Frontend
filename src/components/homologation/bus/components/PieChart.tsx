
// import React, { useCallback, useEffect, useMemo, useState } from "react";

// interface PieChartProps {
//   submissionId: string;
// }

// interface TableInfo {
//   id: string;
//   name: string;
// }

// const TABLES: TableInfo[] = [
//   { id: "form2", name: "Table 2" },
//   { id: "form3", name: "Table 3" },
//   { id: "form5", name: "Table 5" },
//   { id: "form6", name: "Table 6" },
//   { id: "form7c", name: "Table 7C" },
//   { id: "form8", name: "Table 8" },
//   { id: "form11", name: "Table 11" },
//   { id: "form13", name: "Table 13" },
//   { id: "form22p2", name: "Table 22 P2" },
//   { id: "form22p1", name: "Table 22 P1" },
//   { id: "t22b", name: "Table 22B" },
//   { id: "t22c", name: "Table 22C" },
//   { id: "t22d", name: "Table 22D" },
// ];

// const FORM_TABLE_MAP: Record<string, string> = {
//   form2: "T2",
//   form3: "T3",
//   form5: "T5",
//   form6: "T6",
//   form7c: "T7C",
//   form8: "T8",
//   form11: "T11",
//   form13: "T13",
//   form22p2: "T22P2",
//   form22p1: "T22P1",
//   t22b: "T22B",
//   t22c: "T22C",
//   t22d: "T22D",
// };

// const COLORS = {
//   completed: "#16A34A",
//   inProgress: "#F59E0B",
//   notStarted: "#EF4444",
// };

// const API_URL = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

// const getAuthToken = (): string => {
//   try {
//     const persistedRoot = localStorage.getItem("persist:root");

//     if (persistedRoot) {
//       const root = JSON.parse(persistedRoot);
//       let credentials = root?.loginCredential;

//       if (typeof credentials === "string") {
//         try {
//           credentials = JSON.parse(credentials);
//         } catch {
//           credentials = null;
//         }
//       }

//       const token =
//         credentials?.token ||
//         credentials?.accessToken ||
//         credentials?.userData?.token ||
//         credentials?.user?.token ||
//         root?.token ||
//         root?.accessToken;

//       if (typeof token === "string" && token.trim()) {
//         return token.trim();
//       }
//     }
//   } catch (error) {
//     console.error("Unable to read authentication token:", error);
//   }

//   return localStorage.getItem("token")?.trim() || "";
// };

// const getStatus = (progress: number) => {
//   if (progress === 100) return "Completed";
//   if (progress > 0) return "In Progress";
//   return "Not Started";
// };

// const PieChart: React.FC<PieChartProps> = ({ submissionId }) => {
//   const [progressByForm, setProgressByForm] = useState<Record<string, number>>(
//     {},
//   );
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchFormProgress = useCallback(async () => {
//     if (!submissionId) return;

//     try {
//       const token = getAuthToken();

//       if (!token) {
//         throw new Error("Authentication token is missing.");
//       }

//       const response = await fetch(
//         `${API_URL}/bus/submissions/${submissionId}`,
//         {
//           method: "GET",
//           cache: "no-store",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: "application/json",
//           },
//         },
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Failed to fetch document progress.");
//       }

//       const submission = result.data?.data ?? result.data;
//       const tables = submission?.tables || {};

//       const updatedProgress: Record<string, number> = {};

//       Object.entries(FORM_TABLE_MAP).forEach(([formId, tableKey]) => {
//         const percentage = Number(tables[tableKey]?.completionPercentage ?? 0);

//         updatedProgress[formId] = Math.max(
//           0,
//           Math.min(100, Number.isFinite(percentage) ? percentage : 0),
//         );
//       });

//       setProgressByForm(updatedProgress);
//       setError("");
//     } catch (err) {
//       console.error("Pie chart progress error:", err);
//       setError(err instanceof Error ? err.message : "Unable to load progress.");
//     } finally {
//       setLoading(false);
//     }
//   }, [submissionId]);

//   useEffect(() => {
//     setLoading(true);
//     setProgressByForm({});
//     void fetchFormProgress();
//   }, [fetchFormProgress]);

//   useEffect(() => {
//     const handleFocus = () => {
//       void fetchFormProgress();
//     };

//     window.addEventListener("focus", handleFocus);

//     return () => {
//       window.removeEventListener("focus", handleFocus);
//     };
//   }, [fetchFormProgress]);

//   const data = useMemo(() => {
//     const tables = TABLES.map((table) => {
//       const progress = progressByForm[table.id] ?? 0;

//       return {
//         ...table,
//         progress,
//         status: getStatus(progress),
//       };
//     });

//     const completed = tables.filter(
//       (table) => table.status === "Completed",
//     ).length;

//     const inProgress = tables.filter(
//       (table) => table.status === "In Progress",
//     ).length;

//     const notStarted = tables.filter(
//       (table) => table.status === "Not Started",
//     ).length;

//     const average = Math.round(
//       tables.reduce((sum, table) => sum + table.progress, 0) / tables.length,
//     );

//     return {
//       tables,
//       completed,
//       inProgress,
//       notStarted,
//       total: tables.length,
//       average,
//     };
//   }, [progressByForm]);

//   const chartData = [
//     { name: "Completed", count: data.completed, color: COLORS.completed },
//     { name: "In Progress", count: data.inProgress, color: COLORS.inProgress },
//     { name: "Not Started", count: data.notStarted, color: COLORS.notStarted },
//   ];

//   const circumference = 2 * Math.PI * 76;
//   let accumulatedLength = 0;

//   const segments = chartData.map((item) => {
//     const length = (item.count / data.total) * circumference;
//     const offset = accumulatedLength;

//     accumulatedLength += length;

//     return {
//       ...item,
//       length,
//       offset,
//       percentage: (item.count / data.total) * 100,
//     };
//   });

//   if (loading) {
//     return (
//       <div style={styles.loading}>
//         <div style={styles.loader} />
//         <p>Loading document analytics...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div style={styles.error}>
//         <p>{error}</p>
//         <button
//           type="button"
//           onClick={() => {
//             setLoading(true);
//             void fetchFormProgress();
//           }}
//           style={styles.retryButton}
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }

//   const summaryCards = [
//     {
//       label: "Total Documents",
//       value: data.total,
//       color: "#334155",
//       background: "#F1F5F9",
//       icon: "�",
//     },
//     {
//       label: "Completed",
//       value: data.completed,
//       color: COLORS.completed,
//       background: "#DCFCE7",
//       icon: "",
//     },
//     {
//       label: "In Progress",
//       value: data.inProgress,
//       color: COLORS.inProgress,
//       background: "#FEF3C7",
//       icon: "�",
//     },
//     {
//       label: "Not Started",
//       value: data.notStarted,
//       color: COLORS.notStarted,
//       background: "#FEE2E2",
//       icon: "�",
//     },
//   ];

//   return (
//     <section style={styles.container}>
//       <div style={styles.header}>
//         <div>
//           <div style={styles.eyebrow}>BUS DOCUMENT ANALYTICS</div>
//           <h2 style={styles.heading}>Overall Progress</h2>
//           <p style={styles.subtitle}>
//             Completion status of all submitted documents.
//           </p>
//         </div>

//         <div style={styles.liveBadge}>
//           <span style={styles.liveDot} />
//           Live Progress
//         </div>
//       </div>

//       <div style={styles.mainGrid}>
//         <div style={styles.chartPanel}>
//           <div style={styles.chartWrapper}>
//             <svg
//               viewBox="0 0 180 180"
//               width="100%"
//               height="100%"
//               role="img"
//               aria-label={`Average document completion ${data.average}%`}
//             >
//               <circle
//                 cx="90"
//                 cy="90"
//                 r="76"
//                 fill="none"
//                 stroke="#E9EEF4"
//                 strokeWidth="13"
//               />

//               {segments.map((segment) =>
//                 segment.count > 0 ? (
//                   <circle
//                     key={segment.name}
//                     cx="90"
//                     cy="90"
//                     r="76"
//                     fill="none"
//                     stroke={segment.color}
//                     strokeWidth="13"
//                     strokeDasharray={`${segment.length} ${circumference}`}
//                     strokeDashoffset={-segment.offset}
//                     strokeLinecap="butt"
//                     transform="rotate(-90 90 90)"
//                     style={{
//                       transition: "stroke-dasharray 0.6s ease",
//                     }}
//                   >
//                     <title>
//                       {segment.name}: {segment.count} documents
//                     </title>
//                   </circle>
//                 ) : null,
//               )}
//             </svg>

//             <div style={styles.chartCenter}>
//               <span style={styles.centerLabel}>OVERALL</span>
//               <strong style={styles.centerValue}>{data.average}%</strong>
//               <span style={styles.centerCaption}>Completed</span>
//             </div>
//           </div>

//           <div style={styles.chartDescription}>
//             <h3 style={styles.chartTitle}>Document Completion</h3>
//             <p style={styles.chartText}>
//               Average completion across {data.total} document tables.
//             </p>

//             <div style={styles.legend}>
//               {segments.map((item) => (
//                 <div key={item.name} style={styles.legendItem}>
//                   <span
//                     style={{
//                       ...styles.legendDot,
//                       backgroundColor: item.color,
//                     }}
//                   />
//                   <span style={styles.legendName}>{item.name}</span>
//                   <strong style={styles.legendCount}>{item.count}</strong>
//                   <span style={styles.legendPercent}>
//                     {item.percentage.toFixed(0)}%
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         <div style={styles.summaryGrid}>
//           {summaryCards.map((item) => (
//             <div key={item.label} style={styles.summaryCard}>
//               <div
//                 style={{
//                   ...styles.summaryIcon,
//                   backgroundColor: item.background,
//                   color: item.color,
//                 }}
//               >
//                 {item.icon}
//               </div>
//               <div style={styles.summaryValue}>{item.value}</div>
//               <div style={styles.summaryLabel}>{item.label}</div>
//             </div>
//           ))}
//         </div>
//       </div>

//       <div style={styles.detailsPanel}>
//         <div style={styles.detailsHeader}>
//           <div>
//             <h3 style={styles.detailsTitle}>Document Breakdown</h3>
//             <p style={styles.detailsSubtitle}>
//               Individual completion status for each document.
//             </p>
//           </div>
//           <span style={styles.documentCount}>{data.total} Documents</span>
//         </div>

//         <div style={styles.documentGrid}>
//           {data.tables.map((table) => {
//             const color =
//               table.status === "Completed"
//                 ? COLORS.completed
//                 : table.status === "In Progress"
//                   ? COLORS.inProgress
//                   : COLORS.notStarted;

//             return (
//               <div key={table.id} style={styles.documentRow}>
//                 <div style={styles.documentInfo}>
//                   <span style={styles.documentName}>{table.name}</span>
//                   <span
//                     style={{
//                       ...styles.statusBadge,
//                       color,
//                       backgroundColor: `${color}15`,
//                     }}
//                   >
//                     {table.status}
//                   </span>
//                 </div>

//                 <div style={styles.progressContainer}>
//                   <div style={styles.progressTrack}>
//                     <div
//                       style={{
//                         ...styles.progressFill,
//                         width: `${table.progress}%`,
//                         backgroundColor: color,
//                       }}
//                     />
//                   </div>
//                   <strong style={styles.progressValue}>
//                     {table.progress}%
//                   </strong>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </section>
//   );
// };

// const styles: Record<string, React.CSSProperties> = {
//   container: {
//     width: "100%",
//     margin: "10px 0",
//     padding: "14px",
//     background: "#FFFFFF",
//     border: "1px solid #E8EDF3",
//     borderRadius: "12px",
//     boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)",
//     boxSizing: "border-box",
//     fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
//     color: "#172033",
//   },

//   header: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: "8px",
//     marginBottom: "12px",
//   },

//   eyebrow: {
//     color: "#80BF20",
//     fontSize: "9px",
//     fontWeight: 800,
//     letterSpacing: "1.2px",
//     marginBottom: "3px",
//   },

//   heading: {
//     fontSize: "19px",
//     fontWeight: 750,
//     margin: 0,
//     color: "#172033",
//   },

//   subtitle: {
//     fontSize: "11px",
//     color: "#8491A5",
//     margin: "3px 0 0",
//   },

//   liveBadge: {
//     display: "flex",
//     alignItems: "center",
//     gap: "6px",
//     padding: "5px 9px",
//     borderRadius: "20px",
//     background: "#F0FDF4",
//     color: "#15803D",
//     fontSize: "10px",
//     fontWeight: 700,
//   },

//   liveDot: {
//     width: "6px",
//     height: "6px",
//     borderRadius: "50%",
//     background: "#22C55E",
//   },

//   mainGrid: {
//     display: "grid",
//     gridTemplateColumns: "minmax(0, 1.3fr) minmax(240px, 1fr)",
//     gap: "12px",
//     alignItems: "stretch",
//   },

//   chartPanel: {
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     flexWrap: "wrap",
//     gap: "12px",
//     minWidth: 0,
//     background: "#F8FAFC",
//     border: "1px solid #EDF1F6",
//     borderRadius: "10px",
//     padding: "12px",
//     boxSizing: "border-box",
//   },

//   chartWrapper: {
//     position: "relative",
//     width: "155px",
//     height: "155px",
//     flexShrink: 0,
//   },

//   chartCenter: {
//     position: "absolute",
//     inset: 0,
//     display: "flex",
//     flexDirection: "column",
//     justifyContent: "center",
//     alignItems: "center",
//     pointerEvents: "none",
//   },

//   centerLabel: {
//     fontSize: "8px",
//     fontWeight: 800,
//     letterSpacing: "1.3px",
//     color: "#94A3B8",
//   },

//   centerValue: {
//     fontSize: "32px",
//     fontWeight: 800,
//     letterSpacing: "-1px",
//     color: "#172033",
//     lineHeight: 1.1,
//     marginTop: "3px",
//   },

//   centerCaption: {
//     fontSize: "9px",
//     color: "#8491A5",
//     marginTop: "3px",
//   },

//   chartDescription: {
//     flex: "1 1 150px",
//     minWidth: "145px",
//     maxWidth: "260px",
//   },

//   chartTitle: {
//     fontSize: "13px",
//     fontWeight: 750,
//     margin: "0 0 3px",
//     color: "#172033",
//   },

//   chartText: {
//     fontSize: "10px",
//     lineHeight: 1.4,
//     color: "#8491A5",
//     margin: "0 0 7px",
//   },

//   legend: {
//     display: "flex",
//     flexDirection: "column",
//   },

//   legendItem: {
//     display: "flex",
//     alignItems: "center",
//     gap: "7px",
//     padding: "6px 0",
//     borderBottom: "1px solid #E9EEF4",
//   },

//   legendDot: {
//     width: "7px",
//     height: "7px",
//     borderRadius: "50%",
//     flexShrink: 0,
//   },

//   legendName: {
//     flex: 1,
//     fontSize: "10px",
//     fontWeight: 650,
//     color: "#334155",
//   },

//   legendCount: {
//     fontSize: "11px",
//     color: "#172033",
//   },

//   legendPercent: {
//     width: "32px",
//     textAlign: "right",
//     fontSize: "9px",
//     color: "#94A3B8",
//   },

//   summaryGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
//     gap: "8px",
//     minWidth: 0,
//   },

//   summaryCard: {
//     display: "flex",
//     flexDirection: "column",
//     justifyContent: "center",
//     minWidth: 0,
//     padding: "10px 12px",
//     background: "#FFFFFF",
//     border: "1px solid #E8EDF3",
//     borderRadius: "9px",
//     boxSizing: "border-box",
//   },

//   summaryIcon: {
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     width: "23px",
//     height: "23px",
//     borderRadius: "7px",
//     fontSize: "13px",
//     fontWeight: 800,
//     marginBottom: "5px",
//   },

//   summaryValue: {
//     fontSize: "20px",
//     fontWeight: 800,
//     letterSpacing: "-0.5px",
//     color: "#172033",
//     lineHeight: 1.2,
//   },

//   summaryLabel: {
//     fontSize: "9px",
//     color: "#8491A5",
//     fontWeight: 600,
//     marginTop: "3px",
//   },

//   detailsPanel: {
//     marginTop: "12px",
//     border: "1px solid #E8EDF3",
//     borderRadius: "9px",
//     overflow: "hidden",
//   },

//   detailsHeader: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: "7px",
//     padding: "9px 13px",
//     background: "#FAFBFD",
//     borderBottom: "1px solid #E8EDF3",
//   },

//   detailsTitle: {
//     fontSize: "13px",
//     fontWeight: 750,
//     margin: 0,
//     color: "#172033",
//   },

//   detailsSubtitle: {
//     fontSize: "9px",
//     color: "#94A3B8",
//     margin: "2px 0 0",
//   },

//   documentCount: {
//     padding: "4px 8px",
//     background: "#EFF6FF",
//     color: "#2563EB",
//     fontSize: "9px",
//     fontWeight: 700,
//     borderRadius: "20px",
//   },

//   documentGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
//     columnGap: "18px",
//     padding: "3px 13px",
//   },

//   documentRow: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: "8px",
//     minWidth: 0,
//     padding: "8px 0",
//     borderBottom: "1px solid #F1F5F9",
//   },

//   documentInfo: {
//     display: "flex",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: "6px",
//     minWidth: 0,
//   },

//   documentName: {
//     fontSize: "10px",
//     fontWeight: 700,
//     color: "#334155",
//     whiteSpace: "nowrap",
//   },

//   statusBadge: {
//     fontSize: "8px",
//     fontWeight: 700,
//     padding: "3px 6px",
//     borderRadius: "20px",
//     whiteSpace: "nowrap",
//   },

//   progressContainer: {
//     display: "flex",
//     alignItems: "center",
//     gap: "6px",
//     width: "95px",
//     flexShrink: 0,
//   },

//   progressTrack: {
//     height: "5px",
//     flex: 1,
//     background: "#EDF1F5",
//     borderRadius: "10px",
//     overflow: "hidden",
//   },

//   progressFill: {
//     height: "100%",
//     borderRadius: "10px",
//     transition: "width 0.5s ease",
//   },

//   progressValue: {
//     width: "29px",
//     textAlign: "right",
//     fontSize: "9px",
//     color: "#475569",
//   },

//   loading: {
//     padding: "25px 12px",
//     textAlign: "center",
//     color: "#64748B",
//     fontSize: "12px",
//   },

//   loader: {
//     width: "23px",
//     height: "23px",
//     border: "3px solid #E2E8F0",
//     borderTop: "3px solid #80BF20",
//     borderRadius: "50%",
//     margin: "0 auto 8px",
//     animation: "spin 0.8s linear infinite",
//   },

//   error: {
//     padding: "15px",
//     color: "#B91C1C",
//     background: "#FEF2F2",
//     border: "1px solid #FECACA",
//     borderRadius: "9px",
//     fontSize: "12px",
//   },

//   retryButton: {
//     padding: "7px 12px",
//     border: "none",
//     borderRadius: "6px",
//     background: "#80BF20",
//     color: "#FFFFFF",
//     cursor: "pointer",
//     fontWeight: 700,
//     fontSize: "10px",
//   },
// };

// export default PieChart;




import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { DownloadIcon } from "@chakra-ui/icons";

interface PieChartProps {
  submissionId: string;
}

interface TableInfo {
  id: string;
  name: string;
}

const TABLES: TableInfo[] = [
  { id: "form2", name: "Table 2" },
  { id: "form3", name: "Table 3" },
  { id: "form5", name: "Table 5" },
  { id: "form6", name: "Table 6" },
  { id: "form7c", name: "Table 7C" },
  { id: "form8", name: "Table 8" },
  { id: "form11", name: "Table 11" },
  { id: "form13", name: "Table 13" },
  { id: "form22p2", name: "Table 22 P2" },
  { id: "form22p1", name: "Table 22 P1" },
  { id: "t22b", name: "Table 22B" },
  { id: "t22c", name: "Table 22C" },
  { id: "t22d", name: "Table 22D" },
];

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

const COLORS = {
  completed: "#16A34A",
  inProgress: "#F59E0B",
  notStarted: "#EF4444",
};

const API_URL = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

const getAuthToken = (): string => {
  try {
    const persistedRoot = localStorage.getItem("persist:root");

    if (persistedRoot) {
      const root = JSON.parse(persistedRoot);
      let credentials = root?.loginCredential;

      if (typeof credentials === "string") {
        try {
          credentials = JSON.parse(credentials);
        } catch {
          credentials = null;
        }
      }

      const token =
        credentials?.token ||
        credentials?.accessToken ||
        credentials?.userData?.token ||
        credentials?.user?.token ||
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

const getStatus = (progress: number) => {
  if (progress === 100) return "Completed";
  if (progress > 0) return "In Progress";
  return "Not Started";
};

const PieChart: React.FC<PieChartProps> = ({ submissionId }) => {
  const [progressByForm, setProgressByForm] = useState<Record<string, number>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // PDF download additions
  const reportRef = useRef<HTMLElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  const fetchFormProgress = useCallback(async () => {
    if (!submissionId) return;

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication token is missing.");
      }

      const response = await fetch(
        `${API_URL}/bus/submissions/${submissionId}`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch document progress.");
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
      setError("");
    } catch (err) {
      console.error("Pie chart progress error:", err);
      setError(err instanceof Error ? err.message : "Unable to load progress.");
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    setLoading(true);
    setProgressByForm({});
    void fetchFormProgress();
  }, [fetchFormProgress]);

  useEffect(() => {
    const handleFocus = () => {
      void fetchFormProgress();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchFormProgress]);

  const data = useMemo(() => {
    const tables = TABLES.map((table) => {
      const progress = progressByForm[table.id] ?? 0;

      return {
        ...table,
        progress,
        status: getStatus(progress),
      };
    });

    const completed = tables.filter(
      (table) => table.status === "Completed",
    ).length;

    const inProgress = tables.filter(
      (table) => table.status === "In Progress",
    ).length;

    const notStarted = tables.filter(
      (table) => table.status === "Not Started",
    ).length;

    const average = Math.round(
      tables.reduce((sum, table) => sum + table.progress, 0) / tables.length,
    );

    return {
      tables,
      completed,
      inProgress,
      notStarted,
      total: tables.length,
      average,
    };
  }, [progressByForm]);

  const chartData = [
    { name: "Completed", count: data.completed, color: COLORS.completed },
    { name: "In Progress", count: data.inProgress, color: COLORS.inProgress },
    { name: "Not Started", count: data.notStarted, color: COLORS.notStarted },
  ];

  const circumference = 2 * Math.PI * 76;
  let accumulatedLength = 0;

  const segments = chartData.map((item) => {
    const length = (item.count / data.total) * circumference;
    const offset = accumulatedLength;

    accumulatedLength += length;

    return {
      ...item,
      length,
      offset,
      percentage: (item.count / data.total) * 100,
    };
  });

  // PDF DOWNLOAD FUNCTION
  const handleDownloadPDF = async () => {
    const reportElement = reportRef.current;

    if (!reportElement || downloading) return;

    try {
      setDownloading(true);

      // Capture the complete analytics dashboard
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#FFFFFF",
        logging: false,
        scrollY: 0,
      });

      const image = canvas.toDataURL("image/png");

      // Create A4 landscape PDF
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imageHeight = (canvas.height * pageWidth) / canvas.width;

      const totalPages = Math.ceil(imageHeight / pageHeight);

      // Add all dashboard content across PDF pages
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) {
          pdf.addPage();
        }

        pdf.addImage(
          image,
          "PNG",
          0,
          -(page * pageHeight),
          pageWidth,
          imageHeight,
        );
      }

      pdf.save(`Document-Analytics-${submissionId}.pdf`);
    } catch (err) {
      console.error("PDF download error:", err);
      alert("Unable to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.loader} />
        <p>Loading document analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.error}>
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void fetchFormProgress();
          }}
          style={styles.retryButton}
        >
          Try Again
        </button>
      </div>
    );
  }

  const summaryCards = [
  {
    label: "Total Documents",
    value: data.total,
    color: "#334155",
    background: "#F1F5F9",
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 8h6M9 12h6M9 16h6" />
      </svg>
    ),
  },
  {
    label: "Completed",
    value: data.completed,
    color: COLORS.completed,
    background: "#DCFCE7",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m5 12 4 4L19 6" />
      </svg>
    ),
  },
  {
    label: "In Progress",
    value: data.inProgress,
    color: COLORS.inProgress,
    background: "#FEF3C7",
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    label: "Not Started",
    value: data.notStarted,
    color: COLORS.notStarted,
    background: "#FEE2E2",
    icon: (
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="7" />
      </svg>
    ),
  },
];

  return (
    <section ref={reportRef} style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>BUS DOCUMENT ANALYTICS</div>
          <h2 style={styles.heading}>Overall Progress</h2>
          <p style={styles.subtitle}>
            Completion status of all submitted documents.
          </p>
        </div>

        {/* LIVE PROGRESS AND DOWNLOAD BUTTON */}
        <div style={styles.headerActions}>
          {/* <div style={styles.liveBadge}>
            <span style={styles.liveDot} />
            Live Progress
          </div> */}

          <button
  type="button"
  onClick={handleDownloadPDF}
  disabled={downloading}
  data-html2canvas-ignore="true"
  style={{
    ...styles.downloadButton,
    opacity: downloading ? 0.7 : 1,
    cursor: downloading ? "not-allowed" : "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
  }}
>
  {downloading ? (
    "Generating PDF..."
  ) : (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      Download PDF
    </>
  )}
</button>
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.chartPanel}>
          <div style={styles.chartWrapper}>
            <svg
              viewBox="0 0 180 180"
              width="100%"
              height="100%"
              role="img"
              aria-label={`Average document completion ${data.average}%`}
            >
              <circle
                cx="90"
                cy="90"
                r="76"
                fill="none"
                stroke="#E9EEF4"
                strokeWidth="13"
              />

              {segments.map((segment) =>
                segment.count > 0 ? (
                  <circle
                    key={segment.name}
                    cx="90"
                    cy="90"
                    r="76"
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="13"
                    strokeDasharray={`${segment.length} ${circumference}`}
                    strokeDashoffset={-segment.offset}
                    strokeLinecap="butt"
                    transform="rotate(-90 90 90)"
                    style={{
                      transition: "stroke-dasharray 0.6s ease",
                    }}
                  >
                    <title>
                      {segment.name}: {segment.count} documents
                    </title>
                  </circle>
                ) : null,
              )}
            </svg>

            <div style={styles.chartCenter}>
              <span style={styles.centerLabel}>OVERALL</span>
              <strong style={styles.centerValue}>{data.average}%</strong>
              <span style={styles.centerCaption}>Completed</span>
            </div>
          </div>

          <div style={styles.chartDescription}>
            <h3 style={styles.chartTitle}>Document Completion</h3>
            <p style={styles.chartText}>
              Average completion across {data.total} document tables.
            </p>

            <div style={styles.legend}>
              {segments.map((item) => (
                <div key={item.name} style={styles.legendItem}>
                  <span
                    style={{
                      ...styles.legendDot,
                      backgroundColor: item.color,
                    }}
                  />
                  <span style={styles.legendName}>{item.name}</span>
                  <strong style={styles.legendCount}>{item.count}</strong>
                  <span style={styles.legendPercent}>
                    {item.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={styles.summaryGrid}>
          {summaryCards.map((item) => (
            <div key={item.label} style={styles.summaryCard}>
              <div
                style={{
                  ...styles.summaryIcon,
                  backgroundColor: item.background,
                  color: item.color,
                }}
              >
                {item.icon}
              </div>
              <div style={styles.summaryValue}>{item.value}</div>
              <div style={styles.summaryLabel}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.detailsPanel}>
        <div style={styles.detailsHeader}>
          <div>
            <h3 style={styles.detailsTitle}>Document Breakdown</h3>
            <p style={styles.detailsSubtitle}>
              Individual completion status for each document.
            </p>
          </div>
          <span style={styles.documentCount}>{data.total} Documents</span>
        </div>

        <div style={styles.documentGrid}>
          {data.tables.map((table) => {
            const color =
              table.status === "Completed"
                ? COLORS.completed
                : table.status === "In Progress"
                  ? COLORS.inProgress
                  : COLORS.notStarted;

            return (
              <div key={table.id} style={styles.documentRow}>
                <div style={styles.documentInfo}>
                  <span style={styles.documentName}>{table.name}</span>
                  <span
                    style={{
                      ...styles.statusBadge,
                      color,
                      backgroundColor: `${color}15`,
                    }}
                  >
                    {table.status}
                  </span>
                </div>

                <div style={styles.progressContainer}>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${table.progress}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                  <strong style={styles.progressValue}>
                    {table.progress}%
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: "100%",
    margin: "10px 0",
    padding: "14px",
    background: "#FFFFFF",
    border: "1px solid #E8EDF3",
    borderRadius: "12px",
    boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)",
    boxSizing: "border-box",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    color: "#172033",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "12px",
  },

  // Added header action styles
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },

  downloadButton: {
    padding: "7px 12px",
    border: "none",
    borderRadius: "6px",
    background: "#80BF20",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "10px",
  },

  eyebrow: {
    color: "#80BF20",
    fontSize: "9px",
    fontWeight: 800,
    letterSpacing: "1.2px",
    marginBottom: "3px",
  },

  heading: {
    fontSize: "19px",
    fontWeight: 750,
    margin: 0,
    color: "#172033",
  },

  subtitle: {
    fontSize: "11px",
    color: "#8491A5",
    margin: "3px 0 0",
  },

  liveBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 9px",
    borderRadius: "20px",
    background: "#F0FDF4",
    color: "#15803D",
    fontSize: "10px",
    fontWeight: 700,
  },

  liveDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#22C55E",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.3fr) minmax(240px, 1fr)",
    gap: "12px",
    alignItems: "stretch",
  },

  chartPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "12px",
    minWidth: 0,
    background: "#F8FAFC",
    border: "1px solid #EDF1F6",
    borderRadius: "10px",
    padding: "12px",
    boxSizing: "border-box",
  },

  chartWrapper: {
    position: "relative",
    width: "155px",
    height: "155px",
    flexShrink: 0,
  },

  chartCenter: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },

  centerLabel: {
    fontSize: "8px",
    fontWeight: 800,
    letterSpacing: "1.3px",
    color: "#94A3B8",
  },

  centerValue: {
    fontSize: "32px",
    fontWeight: 800,
    letterSpacing: "-1px",
    color: "#172033",
    lineHeight: 1.1,
    marginTop: "3px",
  },

  centerCaption: {
    fontSize: "9px",
    color: "#8491A5",
    marginTop: "3px",
  },

  chartDescription: {
    flex: "1 1 150px",
    minWidth: "145px",
    maxWidth: "260px",
  },

  chartTitle: {
    fontSize: "13px",
    fontWeight: 750,
    margin: "0 0 3px",
    color: "#172033",
  },

  chartText: {
    fontSize: "10px",
    lineHeight: 1.4,
    color: "#8491A5",
    margin: "0 0 7px",
  },

  legend: {
    display: "flex",
    flexDirection: "column",
  },

  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "6px 0",
    borderBottom: "1px solid #E9EEF4",
  },

  legendDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    flexShrink: 0,
  },

  legendName: {
    flex: 1,
    fontSize: "10px",
    fontWeight: 650,
    color: "#334155",
  },

  legendCount: {
    fontSize: "11px",
    color: "#172033",
  },

  legendPercent: {
    width: "32px",
    textAlign: "right",
    fontSize: "9px",
    color: "#94A3B8",
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "8px",
    minWidth: 0,
  },

  summaryCard: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    minWidth: 0,
    padding: "10px 12px",
    background: "#FFFFFF",
    border: "1px solid #E8EDF3",
    borderRadius: "9px",
    boxSizing: "border-box",
  },

  summaryIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "23px",
    height: "23px",
    borderRadius: "7px",
    fontSize: "13px",
    fontWeight: 800,
    marginBottom: "5px",
  },

  summaryValue: {
    fontSize: "20px",
    fontWeight: 800,
    letterSpacing: "-0.5px",
    color: "#172033",
    lineHeight: 1.2,
  },

  summaryLabel: {
    fontSize: "9px",
    color: "#8491A5",
    fontWeight: 600,
    marginTop: "3px",
  },

  detailsPanel: {
    marginTop: "12px",
    border: "1px solid #E8EDF3",
    borderRadius: "9px",
    overflow: "hidden",
  },

  detailsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "7px",
    padding: "9px 13px",
    background: "#FAFBFD",
    borderBottom: "1px solid #E8EDF3",
  },

  detailsTitle: {
    fontSize: "13px",
    fontWeight: 750,
    margin: 0,
    color: "#172033",
  },

  detailsSubtitle: {
    fontSize: "9px",
    color: "#94A3B8",
    margin: "2px 0 0",
  },

  documentCount: {
    padding: "4px 8px",
    background: "#EFF6FF",
    color: "#2563EB",
    fontSize: "9px",
    fontWeight: 700,
    borderRadius: "20px",
  },

  documentGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    columnGap: "18px",
    padding: "3px 13px",
  },

  documentRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    minWidth: 0,
    padding: "8px 0",
    borderBottom: "1px solid #F1F5F9",
  },

  documentInfo: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "6px",
    minWidth: 0,
  },

  documentName: {
    fontSize: "10px",
    fontWeight: 700,
    color: "#334155",
    whiteSpace: "nowrap",
  },

  statusBadge: {
    fontSize: "8px",
    fontWeight: 700,
    padding: "3px 6px",
    borderRadius: "20px",
    whiteSpace: "nowrap",
  },

  progressContainer: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    width: "95px",
    flexShrink: 0,
  },

  progressTrack: {
    height: "5px",
    flex: 1,
    background: "#EDF1F5",
    borderRadius: "10px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: "10px",
    transition: "width 0.5s ease",
  },

  progressValue: {
    width: "29px",
    textAlign: "right",
    fontSize: "9px",
    color: "#475569",
  },

  loading: {
    padding: "25px 12px",
    textAlign: "center",
    color: "#64748B",
    fontSize: "12px",
  },

  loader: {
    width: "23px",
    height: "23px",
    border: "3px solid #E2E8F0",
    borderTop: "3px solid #80BF20",
    borderRadius: "50%",
    margin: "0 auto 8px",
    animation: "spin 0.8s linear infinite",
  },

  error: {
    padding: "15px",
    color: "#B91C1C",
    background: "#FEF2F2",
    border: "1px solid #FECACA",
    borderRadius: "9px",
    fontSize: "12px",
  },

  retryButton: {
    padding: "7px 12px",
    border: "none",
    borderRadius: "6px",
    background: "#80BF20",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "10px"
  },
};

export default PieChart;

