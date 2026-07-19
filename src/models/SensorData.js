import mongoose from "mongoose";

const sensorDataSchema = new mongoose.Schema(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },
    value: {
      type: Number,
      required: [true, "Sensor value is required"],
    },
    unit: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

sensorDataSchema.index({ device: 1, createdAt: -1 });

const SensorData = mongoose.model("SensorData", sensorDataSchema);
export default SensorData;