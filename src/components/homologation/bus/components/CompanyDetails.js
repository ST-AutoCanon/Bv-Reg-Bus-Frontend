import mongoose from "mongoose";

const documentFileSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      default: "",
      trim: true,
    },
    filename: {
      type: String,
      default: "",
    },
    url: {
      type: String,
      default: "",
    },
    mimeType: {
      type: String,
      default: "",
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const companyDetailsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    documents: {
      pan: { type: documentFileSchema, default: null },
      tan: { type: documentFileSchema, default: null },
      gst: { type: documentFileSchema, default: null },
      tin: { type: documentFileSchema, default: null },
      msme: { type: documentFileSchema, default: null },
      wmi: { type: documentFileSchema, default: null },
      companyRegistration: {
        type: documentFileSchema,
        default: null,
      },
      plantAccreditation: {
        type: documentFileSchema,
        default: null,
      },
      other: { type: documentFileSchema, default: null },
    },
  },
  {
    timestamps: true,
  },
);

const CompanyDetails =
  mongoose.models.CompanyDetails ||
  mongoose.model("CompanyDetails", companyDetailsSchema);

export default CompanyDetails;
