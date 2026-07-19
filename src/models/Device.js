import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Device name is required"],
      trim: true,
    },
    deviceId: {
      type: String,
      required: [true, "Unique device ID is required"],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["temperature", "humidity", "motion", "custom"],
      default: "custom",
    },
    status: {
      type: String,
      enum: ["online", "offline"],
      default: "offline",
    },
    // Threshold config used later for alerting (Sprint 3)
    threshold: {
      enabled: { type: Boolean, default: false },
      min: { type: Number, default: null },
      max: { type: Number, default: null },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const Device = mongoose.model("Device", deviceSchema);
export default Device;
