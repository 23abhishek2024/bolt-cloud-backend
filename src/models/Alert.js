import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    device: { type: mongoose.Schema.Types.ObjectId, ref: "Device", required: true },
    value: { type: Number, required: true },
    reason: { type: String, enum: ["above_max", "below_min"], required: true },
    message: { type: String, required: true },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

alertSchema.index({ device: 1, createdAt: -1 });

const Alert = mongoose.model("Alert", alertSchema);
export default Alert;