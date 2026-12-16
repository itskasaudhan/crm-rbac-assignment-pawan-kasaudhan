import mongoose from "mongoose";

const flag = { type: Boolean, default: false };

const templateSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: "Organisation", required: true },
    name: { type: String, required: true, trim: true },
    permissions: {
      canView: flag,
      canCreate: flag,
      canEdit: flag,
      canDelete: flag,
      canExport: flag,
      canAssign: flag,
    },
    visibility: { type: String, enum: ["assigned", "all"], default: "assigned" },
  },
  { timestamps: true }
);

templateSchema.index({ orgId: 1, name: 1 }, { unique: true });

export default mongoose.model("Template", templateSchema);