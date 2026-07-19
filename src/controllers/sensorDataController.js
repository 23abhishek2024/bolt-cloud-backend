import Alert from "../models/Alert.js";
import Device from "../models/Device.js";
import SensorData from "../models/SensorData.js";
import sendEmail from "../utils/sendEmail.js";

export const ingestData = async (req, res) => {
  try {
    const { value, unit } = req.body;
    if (value === undefined || value === null) {
      return res.status(400).json({ message: "A numeric 'value' is required" });
    }

    const device = await Device.findOne({ _id: req.params.id, owner: req.user._id });
    if (!device) return res.status(404).json({ message: "Device not found" });

    const reading = await SensorData.create({ device: device._id, value, unit: unit || "" });

    if (device.status !== "online") {
      device.status = "online";
      await device.save();
    }

    const io = req.app.get("io");
    io.to(`device:${device._id}`).emit("newReading", {
      deviceId: device._id,
      value: reading.value,
      unit: reading.unit,
      timestamp: reading.createdAt,
    });

    if (device.threshold?.enabled) {
      const { min, max } = device.threshold;
      let reason = null;

      if (max !== null && max !== undefined && value > max) reason = "above_max";
      else if (min !== null && min !== undefined && value < min) reason = "below_min";

      if (reason) {
        const message =
          reason === "above_max"
            ? `Device "${device.name}" reading (${value}${reading.unit}) exceeded max threshold (${max}${reading.unit})`
            : `Device "${device.name}" reading (${value}${reading.unit}) dropped below min threshold (${min}${reading.unit})`;

        const alert = await Alert.create({
          device: device._id,
          value,
          reason,
          message,
          emailSent: false,
        });

        sendEmail(req.user.email, `⚠️ Threshold Alert: ${device.name}`, message)
          .then((sent) => {
            if (sent) {
              Alert.findByIdAndUpdate(alert._id, { emailSent: true }).catch(() => {});
            }
          })
          .catch((err) => console.error("Background email send failed:", err.message));

        io.to(`device:${device._id}`).emit("newAlert", {
          deviceId: device._id,
          reason,
          message,
          timestamp: alert.createdAt,
        });
      }
    }

    res.status(201).json({ message: "Reading ingested", reading });
  } catch (err) {
    res.status(500).json({ message: "Failed to ingest data", error: err.message });
  }
};

export const getDeviceData = async (req, res) => {
  try {
    const device = await Device.findOne({ _id: req.params.id, owner: req.user._id });
    if (!device) return res.status(404).json({ message: "Device not found" });

    const limit = parseInt(req.query.limit) || 50;
    const readings = await SensorData.find({ device: device._id }).sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ count: readings.length, readings });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch data", error: err.message });
  }
};