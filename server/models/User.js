import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: "Organisation", required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    isOwner: { type: Boolean, default: false },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: "Template", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);