// import React, { useCallback, useEffect, useRef, useState } from "react";
// import { Plus, Trash2, Upload, FileImage, X } from "lucide-react";
// import StatusPopup from "./StatusPopup";

// // ======================================================
// // TYPES
// // ======================================================

// type SealSignRecord = {
//   _id: string;
//   submissionId: string;
//   documentNumber: string;
//   name: string;
//   designation: string;
//   manufacturer: string;
//   image: string;
//   fileSize?: number;
// };

// type SealSignDetailsProps = {
//   submissionId: string;
//   token: string | null;
//   apiUrl: string;
// };

// type FormValues = {
//   documentNumber: string;
//   name: string;
//   designation: string;
//   manufacturer: string;
// };

// type ConfirmationAction = "delete-image" | "delete-everything" | null;

// type FormActionsProps = {
//   onCancel: () => void;
//   onSave: () => void;
//   saving?: boolean;
//   saveLabel?: string;
// };

// const emptyForm: FormValues = {
//   documentNumber: "",
//   name: "",
//   designation: "",
//   manufacturer: "",
// };

// // ======================================================
// // FORM ACTIONS
// // ======================================================

// const FormActions = ({
//   onCancel,
//   onSave,
//   saving = false,
//   saveLabel = "Save",
// }: FormActionsProps) => {
//   return (
//     <div className="flex w-full flex-row items-center gap-4 bg-white">
//       <button
//         type="button"
//         onClick={onCancel}
//         disabled={saving}
//         className="flex h-12 flex-1 items-center justify-center rounded-lg border border-black bg-white px-6 text-base font-semibold text-black transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
//       >
//         Cancel
//       </button>

//       <button
//         type="button"
//         onClick={onSave}
//         disabled={saving}
//         className="flex h-12 flex-1 items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
//       >
//         {saving ? "Saving..." : saveLabel}
//       </button>
//     </div>
//   );
// };

// // ======================================================
// // COMPONENT
// // ======================================================

// const SealSignDetails: React.FC<SealSignDetailsProps> = ({
//   submissionId,
//   token,
//   apiUrl,
// }) => {
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const [record, setRecord] = useState<SealSignRecord | null>(null);
//   const [form, setForm] = useState<FormValues>({ ...emptyForm });

//   const [image, setImage] = useState<File | null>(null);
//   const [imagePreview, setImagePreview] = useState("");

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [deleting, setDeleting] = useState(false);
//   const [canceling, setCanceling] = useState(false);
//   const [loadFailed, setLoadFailed] = useState(false);

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [statusMessage, setStatusMessage] = useState("");
//   const [statusType, setStatusType] = useState<"success" | "error">("success");

//   const [confirmationAction, setConfirmationAction] =
//     useState<ConfirmationAction>(null);

//   // ======================================================
//   // API URLS
//   // ======================================================

//   const baseUrl = (apiUrl || "").replace(/\/+$/, "");

//   const endpoint = `${baseUrl}/bus/seal-sign/submission/${encodeURIComponent(
//     submissionId || "",
//   )}`;

//   const isUpdating = Boolean(record?._id);

//   // ======================================================
//   // IMAGE URL
//   // ======================================================

//   const getImageUrl = useCallback(
//     (imagePath?: string) => {
//       if (!imagePath) return "";

//       if (/^https?:\/\//i.test(imagePath)) {
//         return imagePath;
//       }

//       const backendURL = baseUrl.replace(/\/api\/?$/, "");
//       const cleanPath = imagePath.replace(/^\/+/, "").replace(/^api\//, "");

//       return `${backendURL}/${cleanPath}`;
//     },
//     [baseUrl],
//   );

//   // ======================================================
//   // API RESPONSE HANDLER
//   // ======================================================

//   const readResponse = async (response: Response) => {
//     const responseText = await response.text();

//     let result: any = {};

//     if (responseText) {
//       try {
//         result = JSON.parse(responseText);
//       } catch {
//         throw new Error("Server returned an invalid JSON response.");
//       }
//     }

//     if (!response.ok) {
//       throw new Error(
//         result?.message ||
//           result?.error ||
//           `Request failed with status ${response.status}.`,
//       );
//     }

//     return result;
//   };

//   // ======================================================
//   // RESET FORM
//   // ======================================================

//   const resetForm = () => {
//     setRecord(null);
//     setForm({ ...emptyForm });
//     setImage(null);
//     setImagePreview("");
//     setError("");
//     setSuccess("");
//     setStatusMessage("");

//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }
//   };

//   // ======================================================
//   // LOAD EXISTING RECORD
//   // ======================================================

//   const loadRecord = useCallback(
//     async (signal?: AbortSignal) => {
//       if (!submissionId) {
//         setRecord(null);
//         setForm({ ...emptyForm });
//         setLoadFailed(true);
//         setError("Submission ID is missing.");
//         setLoading(false);
//         return;
//       }

//       if (!token) {
//         setRecord(null);
//         setForm({ ...emptyForm });
//         setLoadFailed(true);
//         setError("Authentication token not found. Please sign in again.");
//         setLoading(false);
//         return;
//       }

//       try {
//         setLoading(true);
//         setLoadFailed(false);
//         setError("");

//         const response = await fetch(endpoint, {
//           method: "GET",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: "application/json",
//           },
//           cache: "no-store",
//           signal,
//         });

//         const result = await readResponse(response);

//         if (signal?.aborted) return;

//         let data: any = null;

//         if (result && Object.prototype.hasOwnProperty.call(result, "data")) {
//           data = result.data;
//         } else if (
//           result &&
//           Object.prototype.hasOwnProperty.call(result, "body")
//         ) {
//           data = result.body;
//         } else if (
//           result &&
//           Object.prototype.hasOwnProperty.call(result, "sealSign")
//         ) {
//           data = result.sealSign;
//         } else if (result?.sealSigns !== undefined) {
//           data = result.sealSigns;
//         } else if (result?._id) {
//           data = result;
//         } else if (Array.isArray(result)) {
//           data = result;
//         }

//         const finalRecord: SealSignRecord | null = Array.isArray(data)
//           ? (data[0] ?? null)
//           : data && typeof data === "object"
//             ? data
//             : null;

//         if (finalRecord?._id) {
//           setRecord(finalRecord);

//           setForm({
//             documentNumber: finalRecord.documentNumber || "",
//             name: finalRecord.name || "",
//             designation: finalRecord.designation || "",
//             manufacturer: finalRecord.manufacturer || "",
//           });

//           setImage(null);
//           setImagePreview(getImageUrl(finalRecord.image));
//         } else {
//           setRecord(null);
//           setForm({ ...emptyForm });
//           setImage(null);
//           setImagePreview("");
//         }

//         if (fileInputRef.current) {
//           fileInputRef.current.value = "";
//         }

//         setLoadFailed(false);
//       } catch (err) {
//         if (err instanceof Error && err.name === "AbortError") {
//           return;
//         }

//         if (!signal?.aborted) {
//           setRecord(null);
//           setForm({ ...emptyForm });
//           setImage(null);
//           setImagePreview("");
//           setLoadFailed(true);

//           setError(
//             err instanceof Error
//               ? err.message
//               : "Unable to load Seal & Signature details.",
//           );
//         }
//       } finally {
//         if (!signal?.aborted) {
//           setLoading(false);
//         }
//       }
//     },
//     [submissionId, endpoint, token, getImageUrl],
//   );

//   // ======================================================
//   // INITIAL LOAD
//   // ======================================================

//   useEffect(() => {
//     const controller = new AbortController();

//     void loadRecord(controller.signal);

//     return () => {
//       controller.abort();
//     };
//   }, [loadRecord]);

//   // ======================================================
//   // CLEAN UP IMAGE PREVIEW URL
//   // ======================================================

//   useEffect(() => {
//     return () => {
//       if (imagePreview.startsWith("blob:")) {
//         URL.revokeObjectURL(imagePreview);
//       }
//     };
//   }, [imagePreview]);

//   // ======================================================
//   // FIELD CHANGE
//   // ======================================================

//   const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = event.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));

//     setError("");
//     setSuccess("");
//     setStatusMessage("");
//   };

//   // ======================================================
//   // IMAGE CHANGE
//   // ======================================================

//   const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

//     if (!allowedTypes.includes(file.type)) {
//       setStatusType("error");
//       setStatusMessage("Only JPG, PNG and WEBP images are allowed.");
//       event.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       setStatusType("error");
//       setStatusMessage("Image size cannot exceed 5 MB.");
//       event.target.value = "";
//       return;
//     }

//     setError("");
//     setSuccess("");
//     setStatusMessage("");

//     setImage(file);
//     setImagePreview(URL.createObjectURL(file));
//   };

//   // ======================================================
//   // REMOVE SELECTED IMAGE
//   // ======================================================

//   const handleRemoveImage = () => {
//     setImage(null);

//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }

//     if (record?.image) {
//       setImagePreview(getImageUrl(record.image));
//     } else {
//       setImagePreview("");
//     }
//   };

//   // ======================================================
//   // RETRY LOAD
//   // ======================================================

//   const handleRetry = () => {
//     void loadRecord();
//   };

//   // ======================================================
//   // SHOW VALIDATION POPUP
//   // ======================================================

//   const showValidationPopup = (message: string) => {
//     setStatusType("error");
//     setStatusMessage(message);
//   };

//   // ======================================================
//   // SAVE - POST OR PUT
//   // ======================================================

//   const handleSubmit = async () => {
//     if (saving || loading || deleting || canceling) return;

//     if (loadFailed) {
//       showValidationPopup("Please reload the record before saving.");
//       return;
//     }

//     if (!token) {
//       showValidationPopup("Please sign in again.");
//       return;
//     }

//     if (!submissionId) {
//       showValidationPopup("Submission ID is missing.");
//       return;
//     }

//     const missingFields: string[] = [];

//     if (!form.documentNumber.trim()) {
//       missingFields.push("Document Number");
//     }

//     if (!form.name.trim()) {
//       missingFields.push("Homologation Engineer Name");
//     }

//     if (!form.designation.trim()) {
//       missingFields.push("Engineer Designation");
//     }

//     if (!form.manufacturer.trim()) {
//       missingFields.push("Manufacturer Name");
//     }

//     const imageMissing = !image && (!record || !record.image);

//     if (missingFields.length > 0 || imageMissing) {
//       let message = "";

//       if (missingFields.length > 0 && imageMissing) {
//         message = `Please complete the following required fields: ${missingFields.join(
//           ", ",
//         )} and upload the Seal & Signature image.`;
//       } else if (missingFields.length > 0) {
//         message = `Please fill in the following required field(s): ${missingFields.join(
//           ", ",
//         )}.`;
//       } else {
//         message = "Please upload the Seal & Signature image.";
//       }

//       showValidationPopup(message);
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");
//       setSuccess("");
//       setStatusMessage("");

//       const formData = new FormData();

//       formData.append("documentNumber", form.documentNumber.trim());
//       formData.append("name", form.name.trim());
//       formData.append("designation", form.designation.trim());
//       formData.append("manufacturer", form.manufacturer.trim());

//       if (image) {
//         formData.append("image", image);
//       }

//       const updating = Boolean(record?._id);

//       const url =
//         updating && record
//           ? `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}`
//           : endpoint;

//       const method = updating ? "PUT" : "POST";

//       const response = await fetch(url, {
//         method,
//         headers: {
//           Authorization: `Bearer ${token}`,
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       await readResponse(response);

//       setStatusType("success");
//       setStatusMessage(
//         updating
//           ? "Seal & Signature details updated successfully."
//           : "Seal & Signature details saved successfully.",
//       );

//       setImage(null);

//       if (fileInputRef.current) {
//         fileInputRef.current.value = "";
//       }

//       await loadRecord();
//     } catch (err) {
//       setStatusType("error");
//       setStatusMessage(
//         err instanceof Error
//           ? err.message
//           : "Unable to save Seal & Signature details.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ======================================================
//   // OPEN DELETE IMAGE CONFIRMATION
//   // ======================================================

//   const handleDelete = () => {
//     if (!token || !record?._id) {
//       showValidationPopup("Unable to identify the record. Please refresh.");
//       return;
//     }

//     if (deleting || saving || loading || canceling) return;

//     setConfirmationAction("delete-image");
//   };

//   // ======================================================
//   // CANCEL - DELETE EVERYTHING
//   // ======================================================

//   const handleCancel = () => {
//     if (saving || deleting || loading || canceling) return;

//     if (!record?._id) {
//       setForm({ ...emptyForm });
//       setImage(null);
//       setImagePreview("");
//       setError("");
//       setSuccess("");
//       setStatusMessage("");

//       if (fileInputRef.current) {
//         fileInputRef.current.value = "";
//       }

//       setStatusType("success");
//       setStatusMessage("All entered details have been cleared.");
//       return;
//     }

//     if (!token) {
//       showValidationPopup("Please sign in again.");
//       return;
//     }

//     setConfirmationAction("delete-everything");
//   };

//   // ======================================================
//   // CONFIRM DELETE ACTION
//   // ======================================================

//   const confirmDelete = async () => {
//     if (!record?._id || !token || !confirmationAction) return;

//     const action = confirmationAction;

//     try {
//       if (action === "delete-image") {
//         setDeleting(true);
//       } else {
//         setCanceling(true);
//       }

//       setConfirmationAction(null);
//       setError("");
//       setSuccess("");
//       setStatusMessage("");

//       const url =
//         action === "delete-image"
//           ? `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}/image`
//           : `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}`;

//       const response = await fetch(url, {
//         method: "DELETE",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           Accept: "application/json",
//         },
//       });

//       await readResponse(response);

//       if (action === "delete-image") {
//         setRecord((previous) => (previous ? { ...previous, image: "" } : null));

//         setImage(null);
//         setImagePreview("");

//         if (fileInputRef.current) {
//           fileInputRef.current.value = "";
//         }

//         setStatusType("success");
//         setStatusMessage("Seal & Signature image deleted successfully.");
//       } else {
//         setRecord(null);
//         setForm({ ...emptyForm });
//         setImage(null);
//         setImagePreview("");

//         if (fileInputRef.current) {
//           fileInputRef.current.value = "";
//         }

//         setStatusType("success");
//         setStatusMessage(
//           "All Seal & Signature details and the uploaded image have been deleted successfully.",
//         );
//       }
//     } catch (err) {
//       setStatusType("error");
//       setStatusMessage(
//         err instanceof Error
//           ? err.message
//           : action === "delete-image"
//             ? "Unable to delete the image."
//             : "Unable to delete all Seal & Signature details.",
//       );
//     } finally {
//       setDeleting(false);
//       setCanceling(false);
//     }
//   };

//   const actionBusy = saving || loading || deleting || canceling;

//   // ======================================================
//   // RENDER
//   // ======================================================

//   return (
//     <div
//       className="mx-auto w-full max-w-6xl space-y-6"
//       style={{
//         display: "block",
//         visibility: "visible",
//         opacity: 1,
//         width: "100%",
//         minHeight: "300px",
//         height: "auto",
//         position: "relative",
//       }}
//     >
//       {/* HEADER */}

//       <div
//         className="flex flex-wrap items-center justify-between gap-4"
//         style={{ display: "flex", visibility: "visible" }}
//       >
//         <div>
//           <h2 className="text-xl font-semibold text-slate-800">
//             Seal & Signature Details
//           </h2>

//           <p className="mt-1 text-sm text-slate-500">
//             Add or update the seal and signature details for this submission.
//           </p>
//         </div>
//       </div>

//       {/* LOADING */}

//       {loading && (
//         <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
//           Loading Seal & Signature details...
//         </div>
//       )}

//       {/* ADD / UPDATE SECTION */}

//       <div
//         id="seal-sign-details-form"
//         className="w-full rounded-xl border border-slate-200 bg-white shadow-sm"
//         style={{
//           display: "block",
//           visibility: "visible",
//           opacity: 1,
//           width: "100%",
//           minHeight: "300px",
//           height: "auto",
//           position: "relative",
//           overflow: "visible",
//           backgroundColor: "#ffffff",
//           border: "1px solid #cbd5e1",
//           marginTop: "24px",
//           zIndex: 1,
//         }}
//       >
//         {/* SECTION HEADER */}

//         <div
//           className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4"
//           style={{ display: "flex", visibility: "visible" }}
//         >
//           <div>
//             <h3 className="font-semibold text-slate-800">
//               {record
//                 ? "Update Seal & Signature Details"
//                 : "Add Seal & Signature Details"}
//             </h3>

//             <p className="mt-1 text-xs text-slate-500">
//               {record
//                 ? "Saved details are loaded. Edit the fields directly."
//                 : "Enter the details and upload the required image."}
//             </p>
//           </div>
//         </div>

//         {/* SECTION CONTENT */}

//         <div
//           className="space-y-5 p-6"
//           style={{
//             display: "block",
//             visibility: "visible",
//             opacity: 1,
//             width: "100%",
//           }}
//         >
//           {/* TEXT FIELDS */}

//           <div
//             className="grid grid-cols-1 gap-5 md:grid-cols-2"
//             style={{
//               display: "grid",
//               gridTemplateColumns:
//                 "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
//               gap: "20px",
//               width: "100%",
//             }}
//           >
//             {[
//               {
//                 name: "documentNumber",
//                 label: "Document Number",
//                 placeholder: "Enter document number",
//               },
//               {
//                 name: "name",
//                 label: "Homologation Engineer Name",
//                 placeholder: "Enter homologation engineer name",
//               },
//               {
//                 name: "designation",
//                 label: "Engineer Designation",
//                 placeholder: "Enter engineer designation",
//               },
//               {
//                 name: "manufacturer",
//                 label: "Manufacturer Name",
//                 placeholder: "Enter manufacturer name",
//               },
//             ].map((field) => (
//               <div
//                 key={field.name}
//                 style={{
//                   display: "block",
//                   width: "100%",
//                   visibility: "visible",
//                 }}
//               >
//                 <label
//                   htmlFor={`seal-sign-${field.name}`}
//                   className="mb-2 block text-sm font-medium text-slate-700"
//                   style={{ display: "block", visibility: "visible" }}
//                 >
//                   {field.label}
//                   <span className="ml-1 text-red-500">*</span>
//                 </label>

//                 <input
//                   id={`seal-sign-${field.name}`}
//                   type="text"
//                   name={field.name}
//                   value={form[field.name as keyof FormValues]}
//                   onChange={handleChange}
//                   placeholder={field.placeholder}
//                   required
//                   disabled={actionBusy}
//                   style={{
//                     display: "block",
//                     visibility: "visible",
//                     opacity: 1,
//                     width: "100%",
//                     minHeight: "42px",
//                     padding: "10px 12px",
//                     color: "#0f172a",
//                     backgroundColor: "#ffffff",
//                     border: "1px solid #cbd5e1",
//                     borderRadius: "8px",
//                     boxSizing: "border-box",
//                   }}
//                 />
//               </div>
//             ))}
//           </div>

//           {/* IMAGE UPLOAD */}

//           <div
//             style={{
//               display: "block",
//               width: "100%",
//               visibility: "visible",
//             }}
//           >
//             <label className="mb-2 block text-sm font-medium text-slate-700">
//               Seal & Signature Image
//               {!record && <span className="ml-1 text-red-500">*</span>}
//             </label>

//             <label
//               className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 transition hover:border-blue-400 hover:bg-blue-50"
//               style={{
//                 display: "flex",
//                 visibility: "visible",
//                 width: "100%",
//                 minHeight: "140px",
//                 border: "2px dashed #cbd5e1",
//                 borderRadius: "8px",
//                 cursor: "pointer",
//                 backgroundColor: "#f8fafc",
//                 alignItems: "center",
//                 justifyContent: "center",
//               }}
//             >
//               <Upload size={28} className="mb-2 text-slate-500" />

//               <span className="text-sm font-medium text-slate-700">
//                 {image
//                   ? "Choose another image"
//                   : record
//                     ? "Click to replace the existing image"
//                     : "Click here to upload an image"}
//               </span>

//               <span className="mt-1 text-xs text-slate-500">
//                 JPG, PNG or WEBP - Maximum 5 MB
//               </span>

//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept="image/jpeg,image/png,image/webp"
//                 onChange={handleImageChange}
//                 disabled={actionBusy}
//                 style={{ display: "none" }}
//               />
//             </label>

//             {/* IMAGE PREVIEW */}

//             {imagePreview && (
//               <div className="mt-4 w-full">
//                 <p className="mb-2 text-sm font-medium text-slate-600">
//                   {image ? "New Image Preview" : "Saved Image"}
//                 </p>

//                 <div
//                   className="relative flex w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3"
//                   style={{
//                     maxWidth: "320px",
//                     height: "200px",
//                   }}
//                 >
//                   <img
//                     src={imagePreview}
//                     alt="Seal and signature preview"
//                     style={{
//                       display: "block",
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "contain",
//                       objectPosition: "center",
//                     }}
//                   />

//                   {image && (
//                     <button
//                       type="button"
//                       onClick={handleRemoveImage}
//                       disabled={actionBusy}
//                       className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow hover:bg-red-700 disabled:opacity-50"
//                       title="Remove selected image"
//                     >
//                       <X size={14} />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             )}

//             {!imagePreview && record && (
//               <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
//                 <FileImage size={18} />
//                 No saved image available. Please upload an image.
//               </div>
//             )}
//           </div>
//         </div>

//         {/* ACTION BUTTONS */}

//         <div
//           className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4"
//           style={{
//             display: "flex",
//             visibility: "visible",
//             borderTop: "1px solid #e2e8f0",
//             padding: "16px 24px",
//             backgroundColor: "#f8fafc",
//           }}
//         >
//           {record && (
//             <button
//               type="button"
//               onClick={handleDelete}
//               disabled={actionBusy}
//               className="mr-auto flex items-center gap-2 rounded-lg bg-red-50 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
//             >
//               <Trash2 size={16} />
//               {deleting ? "Deleting..." : "Delete Image"}
//             </button>
//           )}

//           <div className={record ? "w-full md:ml-auto md:w-1/2" : "w-full"}>
//             <FormActions
//               onCancel={handleCancel}
//               onSave={handleSubmit}
//               saving={actionBusy || loadFailed}
//               saveLabel={
//                 saving
//                   ? isUpdating
//                     ? "Updating..."
//                     : "Saving..."
//                   : isUpdating
//                     ? "Update Details"
//                     : "Save Details"
//               }
//             />
//           </div>
//         </div>
//       </div>

//       {/* DELETE CONFIRMATION MODAL */}

//       {confirmationAction && (
//         <div
//           className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
//           onClick={() => setConfirmationAction(null)}
//         >
//           <div
//             className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
//             onClick={(event) => event.stopPropagation()}
//           >
//             {/* HEADER */}
//             <div className="mb-4 flex items-center gap-3">
//               <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100">
//                 <Trash2 size={22} className="text-red-600" />
//               </div>

//               <h3 className="text-lg font-semibold text-slate-800">
//                 {confirmationAction === "delete-everything"
//                   ? "Delete All Details?"
//                   : "Delete Image?"}
//               </h3>
//             </div>

//             {/* MESSAGE */}
//             <p className="mb-2 text-sm leading-6 text-slate-600">
//               {confirmationAction === "delete-everything"
//                 ? "Permanently delete all Seal & Signature details and the uploaded image?"
//                 : "Permanently delete the saved Seal & Signature image?"}
//             </p>

//             {confirmationAction === "delete-everything" && (
//               <p className="mb-5 text-sm font-semibold text-red-600">
//                 This action cannot be undone.
//               </p>
//             )}

//             {/* BUTTONS */}
//             <div className="!flex !w-full !flex-row !items-center !justify-end gap-3 pt-3">
//               <button
//                 type="button"
//                 onClick={() => setConfirmationAction(null)}
//                 className="!inline-flex !h-11 !w-auto !min-w-0 !flex-none items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white !px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
//                 style={{ width: "auto", flex: "0 0 auto" }}
//               >
//                 No, Keep Details
//               </button>

//               <button
//                 type="button"
//                 onClick={confirmDelete}
//                 className="!inline-flex !h-11 !w-auto !min-w-0 !flex-none items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red-600 !px-5 text-sm font-semibold text-white transition hover:bg-red-700"
//                 style={{ width: "auto", flex: "0 0 auto" }}
//               >
//                 <Trash2 size={16} />
//                 Yes, Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* STATUS / VALIDATION POPUP */}

//       <StatusPopup
//         message={statusMessage}
//         type={statusType}
//         onClose={() => setStatusMessage("")}
//       />
//     </div>
//   );
// };

// export default SealSignDetails;




import React, { useCallback, useEffect, useRef, useState } from "react";
import { Trash2, Upload, FileImage, X } from "lucide-react";
import StatusPopup from "./StatusPopup";

// ======================================================
// TYPES
// ======================================================

type SealSignRecord = {
  _id: string;
  submissionId: string;
  documentNumber: string;
  name: string;
  designation: string;
  manufacturer: string;
  image: string;
  fileSize?: number;
};

type SealSignDetailsProps = {
  submissionId: string;
  token: string | null;
  apiUrl: string;
};

type FormValues = {
  documentNumber: string;
  name: string;
  designation: string;
  manufacturer: string;
};

type ConfirmationAction = "delete-image" | "delete-everything" | null;

type FormActionsProps = {
  onCancel: () => void;
  onSave: () => void;
  saving?: boolean;
  saveLabel?: string;
};

const emptyForm: FormValues = {
  documentNumber: "",
  name: "",
  designation: "",
  manufacturer: "",
};

// ======================================================
// MANUFACTURER PREFIX HELPERS
// ======================================================

// Remove M/s prefix for displaying the manufacturer name.
const removeManufacturerPrefix = (value: string = "") => {
  return value.replace(/^\s*m\/s\.?\s*/i, "").trim();
};

// Always add M/s before sending manufacturer name to backend.
const normalizeManufacturer = (value: string = "") => {
  const cleaned = removeManufacturerPrefix(value);

  return cleaned ? `M/s ${cleaned}` : "";
};

// ======================================================
// FORM ACTIONS
// ======================================================

const FormActions = ({
  onCancel,
  onSave,
  saving = false,
  saveLabel = "Save",
}: FormActionsProps) => {
  return (
    <div className="flex w-full flex-row items-center gap-4 bg-white">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="flex h-12 flex-1 items-center justify-center rounded-lg border border-black bg-white px-6 text-base font-semibold text-black transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="flex h-12 flex-1 items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving..." : saveLabel}
      </button>
    </div>
  );
};

// ======================================================
// COMPONENT
// ======================================================

const SealSignDetails: React.FC<SealSignDetailsProps> = ({
  submissionId,
  token,
  apiUrl,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [record, setRecord] = useState<SealSignRecord | null>(null);
  const [form, setForm] = useState<FormValues>({ ...emptyForm });

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error">("success");

  const [confirmationAction, setConfirmationAction] =
    useState<ConfirmationAction>(null);

  // ======================================================
  // API URLS
  // ======================================================

  const baseUrl = (apiUrl || "").replace(/\/+$/, "");

  const endpoint = `${baseUrl}/bus/seal-sign/submission/${encodeURIComponent(
    submissionId || "",
  )}`;

  const isUpdating = Boolean(record?._id);

  // ======================================================
  // IMAGE URL
  // ======================================================

  const getImageUrl = useCallback(
    (imagePath?: string) => {
      if (!imagePath) return "";

      if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
      }

      const backendURL = baseUrl.replace(/\/api\/?$/, "");
      const cleanPath = imagePath.replace(/^\/+/, "").replace(/^api\//, "");

      return `${backendURL}/${cleanPath}`;
    },
    [baseUrl],
  );

  // ======================================================
  // API RESPONSE HANDLER
  // ======================================================

  const readResponse = async (response: Response) => {
    const responseText = await response.text();

    let result: any = {};

    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned an invalid JSON response.");
      }
    }

    if (!response.ok) {
      throw new Error(
        result?.message ||
          result?.error ||
          `Request failed with status ${response.status}.`,
      );
    }

    return result;
  };

  // ======================================================
  // LOAD EXISTING RECORD
  // ======================================================

  const loadRecord = useCallback(
    async (signal?: AbortSignal) => {
      if (!submissionId) {
        setRecord(null);
        setForm({ ...emptyForm });
        setLoadFailed(true);
        setStatusType("error");
        setStatusMessage("Submission ID is missing.");
        setLoading(false);
        return;
      }

      if (!token) {
        setRecord(null);
        setForm({ ...emptyForm });
        setLoadFailed(true);
        setStatusType("error");
        setStatusMessage(
          "Authentication token not found. Please sign in again.",
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setLoadFailed(false);

        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
          signal,
        });

        const result = await readResponse(response);

        if (signal?.aborted) return;

        let data: any = null;

        if (result && Object.prototype.hasOwnProperty.call(result, "data")) {
          data = result.data;
        } else if (
          result &&
          Object.prototype.hasOwnProperty.call(result, "body")
        ) {
          data = result.body;
        } else if (
          result &&
          Object.prototype.hasOwnProperty.call(result, "sealSign")
        ) {
          data = result.sealSign;
        } else if (result?.sealSigns !== undefined) {
          data = result.sealSigns;
        } else if (result?._id) {
          data = result;
        } else if (Array.isArray(result)) {
          data = result;
        }

        const finalRecord: SealSignRecord | null = Array.isArray(data)
          ? (data[0] ?? null)
          : data && typeof data === "object"
            ? data
            : null;

        if (finalRecord?._id) {
          setRecord(finalRecord);

          setForm({
            documentNumber: finalRecord.documentNumber || "",
            name: finalRecord.name || "",
            designation: finalRecord.designation || "",

            // Remove existing M/s prefix for the input display.
            manufacturer: removeManufacturerPrefix(
              finalRecord.manufacturer || "",
            ),
          });

          setImage(null);
          setImagePreview(getImageUrl(finalRecord.image));
        } else {
          setRecord(null);
          setForm({ ...emptyForm });
          setImage(null);
          setImagePreview("");
        }

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        setLoadFailed(false);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (!signal?.aborted) {
          setRecord(null);
          setForm({ ...emptyForm });
          setImage(null);
          setImagePreview("");
          setLoadFailed(true);

          setStatusType("error");
          setStatusMessage(
            err instanceof Error
              ? err.message
              : "Unable to load Seal & Signature details.",
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [submissionId, endpoint, token, getImageUrl],
  );

  // ======================================================
  // INITIAL LOAD
  // ======================================================

  useEffect(() => {
    const controller = new AbortController();

    void loadRecord(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadRecord]);

  // ======================================================
  // CLEAN UP IMAGE PREVIEW URL
  // ======================================================

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ======================================================
  // FIELD CHANGE
  // ======================================================

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setStatusMessage("");
  };

  // ======================================================
  // IMAGE CHANGE
  // ======================================================

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setStatusType("error");
      setStatusMessage("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatusType("error");
      setStatusMessage("Image size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setStatusMessage("");

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ======================================================
  // REMOVE SELECTED IMAGE
  // ======================================================

  const handleRemoveImage = () => {
    setImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (record?.image) {
      setImagePreview(getImageUrl(record.image));
    } else {
      setImagePreview("");
    }
  };

  // ======================================================
  // SHOW VALIDATION POPUP
  // ======================================================

  const showValidationPopup = (message: string) => {
    setStatusType("error");
    setStatusMessage(message);
  };

  // ======================================================
  // SAVE - POST OR PUT
  // ======================================================

  const handleSubmit = async () => {
    if (saving || loading || deleting || canceling) return;

    if (loadFailed) {
      showValidationPopup("Please reload the record before saving.");
      return;
    }

    if (!token) {
      showValidationPopup("Please sign in again.");
      return;
    }

    if (!submissionId) {
      showValidationPopup("Submission ID is missing.");
      return;
    }

    const missingFields: string[] = [];

    if (!form.documentNumber.trim()) {
      missingFields.push("Document Number");
    }

    if (!form.name.trim()) {
      missingFields.push("Homologation Engineer Name");
    }

    if (!form.designation.trim()) {
      missingFields.push("Engineer Designation");
    }

    if (!removeManufacturerPrefix(form.manufacturer)) {
      missingFields.push("Manufacturer Name");
    }

    const imageMissing = !image && (!record || !record.image);

    if (missingFields.length > 0 || imageMissing) {
      let message = "";

      if (missingFields.length > 0 && imageMissing) {
        message = `Please complete the following required fields: ${missingFields.join(
          ", ",
        )} and upload the Seal & Signature image.`;
      } else if (missingFields.length > 0) {
        message = `Please fill in the following required field(s): ${missingFields.join(
          ", ",
        )}.`;
      } else {
        message = "Please upload the Seal & Signature image.";
      }

      showValidationPopup(message);
      return;
    }

    try {
      setSaving(true);
      setStatusMessage("");

      const formData = new FormData();

      formData.append("documentNumber", form.documentNumber.trim());
      formData.append("name", form.name.trim());
      formData.append("designation", form.designation.trim());

      // Always send M/s prefix exactly once.
      formData.append("manufacturer", normalizeManufacturer(form.manufacturer));

      if (image) {
        formData.append("image", image);
      }

      const updating = Boolean(record?._id);

      const url =
        updating && record
          ? `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}`
          : endpoint;

      const method = updating ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      await readResponse(response);

      setStatusType("success");
      setStatusMessage(
        updating
          ? "Seal & Signature details updated successfully."
          : "Seal & Signature details saved successfully.",
      );

      setImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadRecord();
    } catch (err) {
      setStatusType("error");
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Unable to save Seal & Signature details.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================================
  // OPEN DELETE IMAGE CONFIRMATION
  // ======================================================

  const handleDelete = () => {
    if (!token || !record?._id) {
      showValidationPopup("Unable to identify the record. Please refresh.");
      return;
    }

    if (deleting || saving || loading || canceling) return;

    setConfirmationAction("delete-image");
  };

  // ======================================================
  // CANCEL - DELETE EVERYTHING
  // ======================================================

  const handleCancel = () => {
    if (saving || deleting || loading || canceling) return;

    if (!record?._id) {
      setForm({ ...emptyForm });
      setImage(null);
      setImagePreview("");
      setStatusMessage("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setStatusType("success");
      setStatusMessage("All entered details have been cleared.");
      return;
    }

    if (!token) {
      showValidationPopup("Please sign in again.");
      return;
    }

    setConfirmationAction("delete-everything");
  };

  // ======================================================
  // CONFIRM DELETE ACTION
  // ======================================================

  const confirmDelete = async () => {
    if (!record?._id || !token || !confirmationAction) return;

    const action = confirmationAction;

    try {
      if (action === "delete-image") {
        setDeleting(true);
      } else {
        setCanceling(true);
      }

      setConfirmationAction(null);
      setStatusMessage("");

      const url =
        action === "delete-image"
          ? `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}/image`
          : `${baseUrl}/bus/seal-sign/${encodeURIComponent(record._id)}`;

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      await readResponse(response);

      if (action === "delete-image") {
        setRecord((previous) => (previous ? { ...previous, image: "" } : null));

        setImage(null);
        setImagePreview("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        setStatusType("success");
        setStatusMessage("Seal & Signature image deleted successfully.");
      } else {
        setRecord(null);
        setForm({ ...emptyForm });
        setImage(null);
        setImagePreview("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        setStatusType("success");
        setStatusMessage(
          "All Seal & Signature details and the uploaded image have been deleted successfully.",
        );
      }
    } catch (err) {
      setStatusType("error");
      setStatusMessage(
        err instanceof Error
          ? err.message
          : action === "delete-image"
            ? "Unable to delete the image."
            : "Unable to delete all Seal & Signature details.",
      );
    } finally {
      setDeleting(false);
      setCanceling(false);
    }
  };

  const actionBusy = saving || loading || deleting || canceling;

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-6"
      style={{
        display: "block",
        visibility: "visible",
        opacity: 1,
        width: "100%",
        minHeight: "300px",
        height: "auto",
        position: "relative",
      }}
    >
      {/* HEADER */}

      <div
        className="flex flex-wrap items-center justify-between gap-4"
        style={{ display: "flex", visibility: "visible" }}
      >
        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            Seal & Signature Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Add or update the seal and signature details for this submission.
          </p>
        </div>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Loading Seal & Signature details...
        </div>
      )}

      {/* ADD / UPDATE SECTION */}

      <div
        id="seal-sign-details-form"
        className="w-full rounded-xl border border-slate-200 bg-white shadow-sm"
        style={{
          display: "block",
          visibility: "visible",
          opacity: 1,
          width: "100%",
          minHeight: "300px",
          height: "auto",
          position: "relative",
          overflow: "visible",
          backgroundColor: "#ffffff",
          border: "1px solid #cbd5e1",
          marginTop: "24px",
          zIndex: 1,
        }}
      >
        {/* SECTION HEADER */}

        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4"
          style={{ display: "flex", visibility: "visible" }}
        >
          <div>
            <h3 className="font-semibold text-slate-800">
              {record
                ? "Update Seal & Signature Details"
                : "Add Seal & Signature Details"}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {record
                ? "Saved details are loaded. Edit the fields directly."
                : "Enter the details and upload the required image."}
            </p>
          </div>
        </div>

        {/* SECTION CONTENT */}

        <div
          className="space-y-5 p-6"
          style={{
            display: "block",
            visibility: "visible",
            opacity: 1,
            width: "100%",
          }}
        >
          {/* TEXT FIELDS */}

          <div
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: "20px",
              width: "100%",
            }}
          >
            {[
              {
                name: "documentNumber",
                label: "Document Number",
                placeholder: "Enter document number",
              },
              {
                name: "name",
                label: "Homologation Engineer Name",
                placeholder: "Enter homologation engineer name",
              },
              {
                name: "designation",
                label: "Engineer Designation",
                placeholder: "Enter engineer designation",
              },
              {
                name: "manufacturer",
                label: "Manufacturer Name",
                placeholder: "Enter manufacturer name",
              },
            ].map((field) => (
              <div
                key={field.name}
                style={{
                  display: "block",
                  width: "100%",
                  visibility: "visible",
                }}
              >
                <label
                  htmlFor={`seal-sign-${field.name}`}
                  className="mb-2 block text-sm font-medium text-slate-700"
                  style={{ display: "block", visibility: "visible" }}
                >
                  {field.label}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                {/* MANUFACTURER INPUT WITH PERMANENT M/s PREFIX */}

                {field.name === "manufacturer" ? (
                  <div
                    className="flex w-full items-center overflow-hidden rounded-lg border border-slate-300 bg-white transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
                    style={{
                      minHeight: "42px",
                      boxSizing: "border-box",
                    }}
                  >
                    <span className="flex h-full shrink-0 items-center self-stretch border-r border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">
                      M/s
                    </span>

                    <input
                      id="seal-sign-manufacturer"
                      type="text"
                      name="manufacturer"
                      value={removeManufacturerPrefix(form.manufacturer)}
                      onChange={handleChange}
                      placeholder="Enter manufacturer name"
                      required
                      disabled={actionBusy}
                      className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
                      style={{
                        width: "100%",
                        minHeight: "42px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                ) : (
                  <input
                    id={`seal-sign-${field.name}`}
                    type="text"
                    name={field.name}
                    value={form[field.name as keyof FormValues]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    required
                    disabled={actionBusy}
                    style={{
                      display: "block",
                      visibility: "visible",
                      opacity: 1,
                      width: "100%",
                      minHeight: "42px",
                      padding: "10px 12px",
                      color: "#0f172a",
                      backgroundColor: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      boxSizing: "border-box",
                    }}
                  />
                )}
              </div>
            ))}
          </div>

          {/* IMAGE UPLOAD */}

          <div
            style={{
              display: "block",
              width: "100%",
              visibility: "visible",
            }}
          >
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Seal & Signature Image
              {!record && <span className="ml-1 text-red-500">*</span>}
            </label>

            <label
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 transition hover:border-blue-400 hover:bg-blue-50"
              style={{
                display: "flex",
                visibility: "visible",
                width: "100%",
                minHeight: "140px",
                border: "2px dashed #cbd5e1",
                borderRadius: "8px",
                cursor: "pointer",
                backgroundColor: "#f8fafc",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Upload size={28} className="mb-2 text-slate-500" />

              <span className="text-sm font-medium text-slate-700">
                {image
                  ? "Choose another image"
                  : record
                    ? "Click to replace the existing image"
                    : "Click here to upload an image"}
              </span>

              <span className="mt-1 text-xs text-slate-500">
                JPG, PNG or WEBP - Maximum 5 MB
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={actionBusy}
                style={{ display: "none" }}
              />
            </label>

            {/* IMAGE PREVIEW */}

            {imagePreview && (
              <div className="mt-4 w-full">
                <p className="mb-2 text-sm font-medium text-slate-600">
                  {image ? "New Image Preview" : "Saved Image"}
                </p>

                <div
                  className="relative flex w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3"
                  style={{
                    maxWidth: "320px",
                    height: "200px",
                  }}
                >
                  <img
                    src={imagePreview}
                    alt="Seal and signature preview"
                    style={{
                      display: "block",
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      objectPosition: "center",
                    }}
                  />

                  {image && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={actionBusy}
                      className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow hover:bg-red-700 disabled:opacity-50"
                      title="Remove selected image"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {!imagePreview && record && (
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <FileImage size={18} />
                No saved image available. Please upload an image.
              </div>
            )}
          </div>
        </div>

        {/* ACTION BUTTONS */}

        <div
          className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4"
          style={{
            display: "flex",
            visibility: "visible",
            borderTop: "1px solid #e2e8f0",
            padding: "16px 24px",
            backgroundColor: "#f8fafc",
          }}
        >
          {record && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={actionBusy}
              className="mr-auto flex items-center gap-2 rounded-lg bg-red-50 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={16} />
              {deleting ? "Deleting..." : "Delete Image"}
            </button>
          )}

          <div className={record ? "w-full md:ml-auto md:w-1/2" : "w-full"}>
            <FormActions
              onCancel={handleCancel}
              onSave={handleSubmit}
              saving={actionBusy || loadFailed}
              saveLabel={
                saving
                  ? isUpdating
                    ? "Updating..."
                    : "Saving..."
                  : isUpdating
                    ? "Update Details"
                    : "Save"
              }
            />
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}

      {confirmationAction && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmationAction(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* HEADER */}

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={22} className="text-red-600" />
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                {confirmationAction === "delete-everything"
                  ? "Delete All Details?"
                  : "Delete Image?"}
              </h3>
            </div>

            {/* MESSAGE */}

            <p className="mb-2 text-sm leading-6 text-slate-600">
              {confirmationAction === "delete-everything"
                ? "Permanently delete all Seal & Signature details and the uploaded image?"
                : "Permanently delete the saved Seal & Signature image?"}
            </p>

            {confirmationAction === "delete-everything" && (
              <p className="mb-5 text-sm font-semibold text-red-600">
                This action cannot be undone.
              </p>
            )}

            {/* BUTTONS */}

            <div className="!flex !w-full !flex-row !items-center !justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setConfirmationAction(null)}
                className="!inline-flex !h-11 !w-auto !min-w-0 !flex-none items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white !px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                style={{ width: "auto", flex: "0 0 auto" }}
              >
                No, Keep Details
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="!inline-flex !h-11 !w-auto !min-w-0 !flex-none items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red-600 !px-5 text-sm font-semibold text-white transition hover:bg-red-700"
                style={{ width: "auto", flex: "0 0 auto" }}
              >
                <Trash2 size={16} />
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS / VALIDATION POPUP */}

      <StatusPopup
        message={statusMessage}
        type={statusType}
        onClose={() => setStatusMessage("")}
      />
    </div>
  );
};

export default SealSignDetails;
