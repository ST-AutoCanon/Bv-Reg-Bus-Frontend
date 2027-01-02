import React, { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Upload, X, CheckCircle2 } from "lucide-react";
import StatusPopup from "../StatusPopup";
import infoIcon from "../../../../../assets/images/infoicon.png";

// ======================================================
// TYPES
// ======================================================

type DocumentType = {
  key: string;
  label: string;
  infoData: string;
  infoImage: string;
  guidelinesData: string;
  guidelineImage: string;
};

type UploadedDocument = {
  originalName?: string;
  filename?: string;
  url?: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt?: string;
};

type CompanyDocuments = Record<string, UploadedDocument | null>;

type PendingUpload = {
  key: string;
  file: File;
};

type CompanyDetailsProps = {
  token: string | null;
  apiUrl: string;
};

type ApiResponse = {
  message?: string;
  error?: string;
  data?: any;
  body?: any;
  companyDetails?: any;
  documents?: any;
};

// ======================================================
// DOCUMENT TYPES
// ======================================================

const documentTypes: DocumentType[] = [
  {
    key: "pan",
    label: "PAN Document",
    infoData: "PAN card issued by the Income Tax Department.",
    infoImage: "",
    guidelinesData: "Upload a clear, readable PAN document.",
    guidelineImage: "",
  },
  {
    key: "tan",
    label: "TAN Document",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "gst",
    label: "GST Certificate",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "tin",
    label: "TIN Certificate",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "msme",
    label: "MSME Certificate",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "wmi",
    label: "WMI Letter",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "companyRegistration",
    label: "Company Registration Details",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "plantAccreditation",
    label: "Plant Accreditation Certificate",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
  {
    key: "other",
    label: "Other Supporting Documents",
    infoData: "",
    infoImage: "",
    guidelinesData: "",
    guidelineImage: "",
  },
];

// ======================================================
// CONSTANTS
// ======================================================

const allowedExtensions = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];
const maxFileSize = 10 * 1024 * 1024;

const initialDocuments = (): CompanyDocuments =>
  Object.fromEntries(documentTypes.map((document) => [document.key, null]));

const getExtension = (fileName: string) => {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : "";
};

// ======================================================
// COMPONENT
// ======================================================

const CompanyDetails: React.FC<CompanyDetailsProps> = ({ token, apiUrl }) => {
  const [documents, setDocuments] =
    useState<CompanyDocuments>(initialDocuments);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error">("success");

  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(
    null,
  );

  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // ======================================================
  // API URLS
  // ======================================================

  const baseUrl = (apiUrl || "").replace(/\/+$/, "");

  const endpoint = `${baseUrl}/bus/company-details`;

  const actionBusy = loading || saving || deleting;

  const uploadedCount = Object.values(documents).filter(
    (document) => document !== null,
  ).length;

  // ======================================================
  // API RESPONSE HANDLER
  // ======================================================

  const readResponse = async (response: Response): Promise<ApiResponse> => {
    const responseText = await response.text();

    let result: ApiResponse = {};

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
  // GET DOCUMENTS FROM API RESPONSE
  // ======================================================

  const extractDocuments = (result: ApiResponse): CompanyDocuments => {
    let data: any = result;

    // Support common response structures.
    if (data?.data !== undefined) {
      data = data.data;
    } else if (data?.body !== undefined) {
      data = data.body;
    } else if (data?.companyDetails !== undefined) {
      data = data.companyDetails;
    }

    // Some APIs return another nested data object.
    if (data?.data !== undefined) {
      data = data.data;
    }

    const savedDocuments =
      data?.documents && typeof data.documents === "object"
        ? data.documents
        : {};

    const resultDocuments = initialDocuments();

    documentTypes.forEach(({ key }) => {
      const savedFile = savedDocuments[key];

      if (savedFile && typeof savedFile === "object") {
        resultDocuments[key] = {
          originalName:
            savedFile.originalName ||
            savedFile.originalname ||
            savedFile.fileName ||
            savedFile.filename ||
            "",
          filename: savedFile.filename || "",
          url: savedFile.url || "",
          mimeType: savedFile.mimeType || "",
          fileSize: Number(savedFile.fileSize || 0),
          uploadedAt: savedFile.uploadedAt || "",
        };
      }
    });

    return resultDocuments;
  };

  // ======================================================
  // LOAD EXISTING DOCUMENTS
  // ======================================================

  const loadDocuments = useCallback(
    async (signal?: AbortSignal) => {
      if (!token) {
        setDocuments(initialDocuments());
        setStatusType("error");
        setStatusMessage(
          "Authentication token not found. Please sign in again.",
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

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

        const savedDocuments = extractDocuments(result);

        setDocuments(savedDocuments);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        if (!signal?.aborted) {
          setDocuments(initialDocuments());
          setStatusType("error");
          setStatusMessage(
            error instanceof Error
              ? error.message
              : "Unable to load company documents.",
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [endpoint, token],
  );

  // ======================================================
  // INITIAL LOAD
  // ======================================================

  useEffect(() => {
    const controller = new AbortController();

    void loadDocuments(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadDocuments]);

  // ======================================================
  // SELECT AND VALIDATE DOCUMENT
  // ======================================================

  const handleFileChange = (
    key: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!allowedExtensions.includes(getExtension(file.name))) {
      setStatusType("error");
      setStatusMessage("Please upload a PDF, PNG, JPG, JPEG or WEBP file.");
      event.target.value = "";
      return;
    }

    if (file.size > maxFileSize) {
      setStatusType("error");
      setStatusMessage("Each document must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }

    setPendingUpload({
      key,
      file,
    });

    setStatusMessage("");

    // Clear input so the same file can be selected again.
    event.target.value = "";
  };

  // ======================================================
  // CONFIRM UPLOAD - POST
  // ======================================================

  const handleConfirmUpload = async () => {
    if (!pendingUpload || saving || deleting || loading) return;

    if (!token) {
      setStatusType("error");
      setStatusMessage("Please sign in again.");
      return;
    }

    const { key, file } = pendingUpload;

    try {
      setSaving(true);
      setStatusMessage("");

      const formData = new FormData();

      // Must match upload.single("file") in backend route.
      formData.append("file", file);

      const response = await fetch(`${endpoint}/${encodeURIComponent(key)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      await readResponse(response);

      // Update the local document only after backend success.
      setDocuments((previous) => ({
        ...previous,
        [key]: {
          originalName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      }));

      setPendingUpload(null);

      setStatusType("success");
      setStatusMessage(
        `${documentTypes.find((item) => item.key === key)?.label} uploaded successfully.`,
      );

      // Reload to get the exact saved metadata from the backend.
      await loadDocuments();
    } catch (error) {
      setStatusType("error");
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload the document. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================================
  // CANCEL PENDING UPLOAD
  // ======================================================

  const cancelPendingUpload = () => {
    if (saving) return;
    setPendingUpload(null);
  };

  // ======================================================
  // DELETE ONE DOCUMENT
  // ======================================================

  const removeFile = async (key: string) => {
    if (actionBusy) return;

    if (!token) {
      setStatusType("error");
      setStatusMessage("Please sign in again.");
      return;
    }

    try {
      setDeleting(true);
      setStatusMessage("");

      const response = await fetch(`${endpoint}/${encodeURIComponent(key)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      await readResponse(response);

      setDocuments((previous) => ({
        ...previous,
        [key]: null,
      }));

      if (fileRefs.current[key]) {
        fileRefs.current[key]!.value = "";
      }

      setStatusType("success");
      setStatusMessage("Document deleted successfully.");
    } catch (error) {
      setStatusType("error");
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete the document.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // ======================================================
  // CLEAR ALL DOCUMENTS - DELETE
  // ======================================================

  const clearFiles = async () => {
    if (actionBusy || uploadedCount === 0) return;

    if (!token) {
      setStatusType("error");
      setStatusMessage("Please sign in again.");
      return;
    }

    try {
      setDeleting(true);
      setStatusMessage("");

      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      await readResponse(response);

      setDocuments(initialDocuments());
      setPendingUpload(null);

      Object.values(fileRefs.current).forEach((input) => {
        if (input) input.value = "";
      });

      setStatusType("success");
      setStatusMessage("All company documents deleted successfully.");
    } catch (error) {
      setStatusType("error");
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete company documents.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // ======================================================
  // FILE SIZE FORMAT
  // ======================================================

  const formatFileSize = (size: number) => {
    if (!size) return "";

    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // ======================================================
  // DISPLAY FILE NAME
  // ======================================================

  const getFileName = (file: UploadedDocument) => {
    return file.originalName || file.filename || "Uploaded document";
  };

  // ======================================================
  // ACTIVE GUIDELINE DOCUMENT
  // ======================================================

  const activeGuidelineDocument = pendingUpload
    ? documentTypes.find((item) => item.key === pendingUpload.key)
    : null;

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="company-upload">
      <style>{`
        .company-upload,
        .company-upload * {
          box-sizing: border-box;
        }

        .company-upload {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          color: #1e293b;
        }

        .company-upload__heading {
          margin-bottom: 22px;
        }

        .company-upload__heading h2 {
          margin: 0;
          color: #1e293b;
          font-size: 22px;
          font-weight: 650;
        }

        .company-upload__heading p {
          margin: 6px 0 0;
          color: #64748b;
          font-size: 14px;
        }

        .company-upload__summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 16px;
          padding: 14px 18px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #f8fafc;
        }

        .company-upload__summary-top {
          display: flex;
          justify-content: space-between;
          width: 100%;
          gap: 12px;
        }

        .company-upload__summary-label {
          color: #475569;
          font-size: 13px;
          font-weight: 500;
        }

        .company-upload__summary-count {
          color: #2563eb;
          font-size: 13px;
          font-weight: 700;
        }

        .company-upload__progress {
          width: 100%;
          height: 6px;
          overflow: hidden;
          border-radius: 10px;
          background: #e2e8f0;
        }

        .company-upload__progress-fill {
          height: 100%;
          border-radius: 10px;
          background: #2563eb;
          transition: width 0.2s ease;
        }

        .company-upload__form {
          width: 100%;
          overflow: visible;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
        }

        .company-upload__list-heading {
          display: grid;
          grid-template-columns: minmax(180px, 1.2fr) minmax(160px, 1fr) auto;
          align-items: center;
          gap: 16px;
          padding: 15px 22px;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
          border-radius: 12px 12px 0 0;
        }

        .company-upload__list-heading span {
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .company-upload__row {
          display: grid;
          grid-template-columns: minmax(180px, 1.2fr) minmax(160px, 1fr) auto;
          align-items: center;
          gap: 16px;
          min-height: 84px;
          padding: 15px 22px;
          border-bottom: 1px solid #f1f5f9;
          transition: background 0.2s ease;
        }

        .company-upload__row:last-child {
          border-bottom: none;
        }

        .company-upload__row:hover {
          background: #fafcff;
        }

        .company-upload__document {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .company-upload__document-icon {
          display: flex;
          flex: 0 0 42px;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 9px;
          background: #eff6ff;
          color: #2563eb;
        }

        .company-upload__document-info {
          min-width: 0;
        }

        .company-upload__document-title {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
        }

        .company-upload__document-title h3 {
          margin: 0;
          overflow-wrap: anywhere;
          color: #334155;
          font-size: 14px;
          font-weight: 600;
        }

        .company-upload__document-info > p {
          margin: 4px 0 0;
          color: #94a3b8;
          font-size: 11px;
        }

        .company-upload__info-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;
          flex: 0 0 auto;
        }

        .company-upload__info-trigger {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          width: 19px;
          height: 19px;
          padding: 0 !important;
          border: none !important;
          border-radius: 50%;
          background: transparent !important;
          cursor: pointer;
        }

        .company-upload__info-icon {
          display: block;
          width: 17px;
          height: 17px;
          object-fit: contain;
        }

        .company-upload__info-tooltip {
          position: absolute;
          z-index: 1000;
          top: calc(100% + 10px);
          left: 0;
          width: 300px;
          max-width: calc(100vw - 45px);
          max-height: 350px;
          padding: 15px;
          overflow-y: auto;
          border: 1px solid #334155;
          border-radius: 9px;
          background: #1e293b;
          color: #fff;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(5px);
          transition: opacity 0.18s ease, transform 0.18s ease,
            visibility 0.18s ease;
        }

        .company-upload__info-wrapper:hover
          .company-upload__info-tooltip,
        .company-upload__info-wrapper:focus-within
          .company-upload__info-tooltip {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0);
        }

        .company-upload__info-tooltip h4 {
          margin: 0 0 9px;
          color: #93c5fd;
          font-size: 12px;
          font-weight: 700;
        }

        .company-upload__info-tooltip p {
          margin: 0;
          color: #e2e8f0;
          font-size: 12px;
          line-height: 1.6;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        .company-upload__tooltip-image {
          display: block;
          width: 100%;
          max-height: 200px;
          border: 1px solid #475569;
          border-radius: 6px;
          background: #fff;
          object-fit: contain;
        }

        .company-upload__tooltip-placeholder {
          color: #cbd5e1;
          font-size: 11px;
          font-style: italic;
        }

        .company-upload__status {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          color: #94a3b8;
          font-size: 12px;
        }

        .company-upload__status--uploaded {
          color: #059669;
        }

        .company-upload__file-details {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }

        .company-upload__file-details span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .company-upload__actions-cell {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .company-upload__hidden-input {
          display: none !important;
        }

        .company-upload button {
          position: static !important;
          float: none !important;
          margin: 0 !important;
          font-family: inherit;
          text-transform: none;
          letter-spacing: normal;
          cursor: pointer;
          box-sizing: border-box;
        }

        .company-upload__upload-btn {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-width: 105px;
          height: 36px !important;
          padding: 0 12px !important;
          border: 1px solid #bfdbfe !important;
          border-radius: 7px !important;
          background: #eff6ff !important;
          color: #2563eb !important;
          font-size: 12px;
          font-weight: 600;
          box-shadow: none !important;
          white-space: nowrap;
        }

        .company-upload__upload-btn:hover {
          border-color: #93c5fd !important;
          background: #dbeafe !important;
        }

        .company-upload__remove-btn {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          width: 34px !important;
          min-width: 34px !important;
          height: 34px !important;
          padding: 0 !important;
          border: none !important;
          border-radius: 7px !important;
          background: #fff1f2 !important;
          color: #e11d48 !important;
          box-shadow: none !important;
        }

        .company-upload__remove-btn:hover {
          background: #ffe4e6 !important;
        }

        .company-upload__footer {
          display: flex !important;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          width: 100%;
          padding: 18px 22px !important;
          border-top: 1px solid #e2e8f0;
          border-radius: 0 0 12px 12px;
          background: #f8fafc;
        }

        .company-upload__footer-note {
          color: #64748b;
          font-size: 12px;
        }

        .company-upload__clear-btn {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          min-width: 120px;
          height: 40px !important;
          padding: 0 18px !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 8px !important;
          background: #fff !important;
          color: #475569 !important;
          font-size: 13px;
          font-weight: 600;
          box-shadow: none !important;
        }

        .company-upload__clear-btn:hover {
          background: #f1f5f9 !important;
        }

        .company-upload button:disabled {
          cursor: not-allowed !important;
          opacity: 0.55;
        }

        .company-upload__modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(15, 23, 42, 0.6);
        }

        .company-upload__modal {
          width: 100%;
          max-width: 580px;
          max-height: 85vh;
          overflow-y: auto;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        }

        .company-upload__modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 20px 24px;
          border-bottom: 1px solid #e2e8f0;
        }

        .company-upload__modal-header h3 {
          margin: 0;
          color: #1e293b;
          font-size: 18px;
          font-weight: 700;
        }

        .company-upload__modal-close {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          width: 32px !important;
          min-width: 32px !important;
          height: 32px !important;
          padding: 0 !important;
          border: none !important;
          border-radius: 7px !important;
          background: #f1f5f9 !important;
          color: #475569 !important;
        }

        .company-upload__modal-body {
          padding: 22px 24px;
        }

        .company-upload__modal-description {
          margin: 0 0 16px;
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        .company-upload__modal-file {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #f8fafc;
          color: #334155;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .company-upload__modal-section h4 {
          margin: 0 0 10px;
          color: #334155;
          font-size: 14px;
          font-weight: 700;
        }

        .company-upload__modal-section p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
          white-space: pre-line;
        }

        .company-upload__modal-image {
          display: block;
          width: 100%;
          max-height: 320px;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          background: #f8fafc;
          object-fit: contain;
        }

        .company-upload__modal-empty {
          padding: 16px;
          border: 1px dashed #cbd5e1;
          border-radius: 8px;
          color: #94a3b8;
          font-size: 12px;
          text-align: center;
        }

        .company-upload__modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 24px;
          border-top: 1px solid #e2e8f0;
          background: #f8fafc;
        }

        .company-upload__modal-cancel,
        .company-upload__modal-ok {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          min-width: 100px;
          height: 40px !important;
          padding: 0 20px !important;
          border-radius: 7px !important;
          font-size: 13px;
          font-weight: 600;
        }

        .company-upload__modal-cancel {
          border: 1px solid #cbd5e1 !important;
          background: #fff !important;
          color: #475569 !important;
        }

        .company-upload__modal-ok {
          gap: 7px;
          border: 1px solid #2563eb !important;
          background: #2563eb !important;
          color: #fff !important;
        }

        .company-upload__modal-ok:hover {
          background: #1d4ed8 !important;
        }

        .company-upload__loading {
          margin-bottom: 14px;
          padding: 11px 15px;
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          background: #eff6ff;
          color: #1d4ed8;
          font-size: 13px;
        }

        @media (max-width: 768px) {
          .company-upload {
            padding: 12px;
          }

          .company-upload__heading h2 {
            font-size: 19px;
          }

          .company-upload__list-heading {
            display: none;
          }

          .company-upload__row {
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 10px;
            padding: 15px;
          }

          .company-upload__document {
            grid-column: 1 / -1;
          }

          .company-upload__status {
            min-width: 0;
          }

          .company-upload__actions-cell {
            grid-column: 1 / -1;
            grid-row: 3;
            justify-content: flex-start;
            flex-wrap: wrap;
          }

          .company-upload__footer {
            align-items: stretch;
            padding: 15px !important;
          }

          .company-upload__footer-note {
            width: 100%;
          }

          .company-upload__clear-btn {
            width: 100%;
          }

          .company-upload__modal-header,
          .company-upload__modal-body,
          .company-upload__modal-footer {
            padding-left: 17px;
            padding-right: 17px;
          }
        }

        @media (max-width: 400px) {
          .company-upload__upload-btn {
            min-width: 90px;
            padding: 0 8px !important;
          }
        }
      `}</style>

      {/* HEADING */}

      <div className="company-upload__heading">
        <h2>Company Document Upload</h2>
        <p>
          Upload and manage your company registration and compliance documents.
        </p>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="company-upload__loading">
          Loading company documents...
        </div>
      )}

      {/* PROGRESS */}

      <div className="company-upload__summary">
        <div className="company-upload__summary-top">
          <span className="company-upload__summary-label">
            Document Upload Progress
          </span>

          <span className="company-upload__summary-count">
            {uploadedCount} / {documentTypes.length} Uploaded
          </span>
        </div>

        <div className="company-upload__progress">
          <div
            className="company-upload__progress-fill"
            style={{
              width: `${(uploadedCount / documentTypes.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* DOCUMENT LIST */}

      <div className="company-upload__form">
        <div className="company-upload__list-heading">
          <span>Document Name</span>
          <span>File Status</span>
          <span>Actions</span>
        </div>

        <div className="company-upload__rows">
          {documentTypes.map((document) => {
            const file = documents[document.key];

            return (
              <div key={document.key} className="company-upload__row">
                {/* DOCUMENT NAME AND INFORMATION */}

                <div className="company-upload__document">
                  <div className="company-upload__document-icon">
                    <FileText size={21} />
                  </div>

                  <div className="company-upload__document-info">
                    <div className="company-upload__document-title">
                      <h3>{document.label}</h3>

                      {/* INFORMATION TOOLTIP */}

                      <div className="company-upload__info-wrapper">
                        <button
                          type="button"
                          className="company-upload__info-trigger"
                          aria-label={`Information about ${document.label}`}
                        >
                          <img
                            src={infoIcon}
                            alt=""
                            className="company-upload__info-icon"
                          />
                        </button>

                        <div className="company-upload__info-tooltip">
                          <h4>Document Information</h4>

                          {document.infoImage ? (
                            <img
                              src={document.infoImage}
                              alt={`${document.label} information`}
                              className="company-upload__tooltip-image"
                            />
                          ) : document.infoData ? (
                            <p>{document.infoData}</p>
                          ) : (
                            <div className="company-upload__tooltip-placeholder">
                              Information will be added here.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <p>PDF, PNG, JPG, JPEG or WEBP · Max 10 MB</p>
                  </div>
                </div>

                {/* FILE STATUS */}

                <div
                  className={`company-upload__status ${
                    file ? "company-upload__status--uploaded" : ""
                  }`}
                >
                  {file ? (
                    <div className="company-upload__file-details">
                      <CheckCircle2 size={16} />

                      <span title={getFileName(file)}>
                        {getFileName(file)}
                        {file.fileSize
                          ? ` (${formatFileSize(file.fileSize)})`
                          : ""}
                      </span>
                    </div>
                  ) : (
                    <span>Not uploaded</span>
                  )}
                </div>

                {/* UPLOAD AND REMOVE ACTIONS */}

                <div className="company-upload__actions-cell">
                  <input
                    ref={(element) => {
                      fileRefs.current[document.key] = element;
                    }}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                    className="company-upload__hidden-input"
                    onChange={(event) => handleFileChange(document.key, event)}
                    disabled={actionBusy}
                  />

                  <button
                    type="button"
                    className="company-upload__upload-btn"
                    onClick={() => fileRefs.current[document.key]?.click()}
                    disabled={actionBusy}
                  >
                    <Upload size={15} />
                    {file ? "Replace" : "Upload"}
                  </button>

                  {file && (
                    <button
                      type="button"
                      className="company-upload__remove-btn"
                      onClick={() => void removeFile(document.key)}
                      disabled={actionBusy}
                      aria-label={`Remove ${document.label}`}
                      title="Remove document"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}

        <div className="company-upload__footer">
          <span className="company-upload__footer-note">
            Supported formats: PDF, PNG, JPG, JPEG and WEBP. Maximum file size:
            10 MB.
          </span>

          <button
            type="button"
            onClick={() => void clearFiles()}
            disabled={actionBusy || uploadedCount === 0}
            className="company-upload__clear-btn"
          >
            {deleting ? "Deleting..." : "Clear Files"}
          </button>
        </div>
      </div>

      {/* GUIDELINES CONFIRMATION POPUP */}

      {pendingUpload && activeGuidelineDocument && (
        <div
          className="company-upload__modal-overlay"
          onClick={cancelPendingUpload}
        >
          <div
            className="company-upload__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-upload-guidelines-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="company-upload__modal-header">
              <h3 id="company-upload-guidelines-title">Upload Guidelines</h3>

              <button
                type="button"
                className="company-upload__modal-close"
                onClick={cancelPendingUpload}
                disabled={saving}
                aria-label="Close guidelines"
              >
                <X size={18} />
              </button>
            </div>

            <div className="company-upload__modal-body">
              <p className="company-upload__modal-description">
                Please review the guidelines before confirming your document
                upload.
              </p>

              <div className="company-upload__modal-file">
                <FileText size={20} />

                <div>
                  <strong>{activeGuidelineDocument.label}</strong>

                  <div>
                    {pendingUpload.file.name} ·{" "}
                    {formatFileSize(pendingUpload.file.size)}
                  </div>
                </div>
              </div>

              <section className="company-upload__modal-section">
                <h4>{activeGuidelineDocument.label} Guidelines</h4>

                {activeGuidelineDocument.guidelineImage ? (
                  <img
                    src={activeGuidelineDocument.guidelineImage}
                    alt={`${activeGuidelineDocument.label} upload guidelines`}
                    className="company-upload__modal-image"
                  />
                ) : activeGuidelineDocument.guidelinesData ? (
                  <p>{activeGuidelineDocument.guidelinesData}</p>
                ) : (
                  <div className="company-upload__modal-empty">
                    No specific upload guidelines have been added for this
                    document.
                  </div>
                )}
              </section>
            </div>

            <div className="company-upload__modal-footer">
              <button
                type="button"
                className="company-upload__modal-cancel"
                onClick={cancelPendingUpload}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                className="company-upload__modal-ok"
                onClick={() => void handleConfirmUpload()}
                disabled={saving}
              >
                {saving ? (
                  "Uploading..."
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    OK & Upload
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS POPUP */}

      <StatusPopup
        message={statusMessage}
        type={statusType}
        onClose={() => setStatusMessage("")}
      />
    </div>
  );
};

export default CompanyDetails;
