import { invalidateUserCache } from "../middleware/cache.js";
import Alert from "../models/Alert.js";
import Device from "../models/Device.js";

export const createDevice = async (req, res) => {
  try {
    const { name, deviceId, type } = req.body;
    if (!name || !deviceId) {
      return res.status(400).json({ message: "Device name and deviceId are required" });
    }
    const existing = await Device.findOne({ deviceId });
    if (existing) {
      return res.status(409).json({ message: "A device with this deviceId already exists" });
    }
    const device = await Device.create({ name, deviceId, type, owner: req.user._id });
    await invalidateUserCache(req.user._id);
    res.status(201).json({ message: "Device registered", device });
  } catch (err) {
    res.status(500).json({ message: "Failed to create device", error: err.message });
  }
};

export const getDevices = async (req, res) => {
  try {
    const devices = await Device.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: devices.length, devices });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch devices", error: err.message });
  }
};

export const getDeviceById = async (req, res) => {
  try {
    const device = await Device.findOne({ _id: req.params.id, owner: req.user._id });
    if (!device) return res.status(404).json({ message: "Device not found" });
    res.status(200).json({ device });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch device", error: err.message });
  }
};

export const updateDevice = async (req, res) => {
  try {
    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!device) return res.status(404).json({ message: "Device not found" });
    await invalidateUserCache(req.user._id);
    res.status(200).json({ message: "Device updated", device });
  } catch (err) {
    res.status(500).json({ message: "Failed to update device", error: err.message });
  }
};

export const deleteDevice = async (req, res) => {
  try {
    const device = await Device.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!device) return res.status(404).json({ message: "Device not found" });
    await invalidateUserCache(req.user._id);
    res.status(200).json({ message: "Device deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete device", error: err.message });
  }
};

export const setThreshold = async (req, res) => {
  try {
    const { enabled, min, max } = req.body;
    if (enabled && min === undefined && max === undefined) {
      return res.status(400).json({ message: "Provide at least a min or max value to enable thresholds" });
    }
    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { threshold: { enabled: !!enabled, min: min ?? null, max: max ?? null } },
      { new: true, runValidators: true }
    );
    if (!device) return res.status(404).json({ message: "Device not found" });
    res.status(200).json({ message: "Threshold updated", device });
  } catch (err) {
    res.status(500).json({ message: "Failed to update threshold", error: err.message });
  }
};

export const getDeviceAlerts = async (req, res) => {
  try {
    const device = await Device.findOne({ _id: req.params.id, owner: req.user._id });
    if (!device) return res.status(404).json({ message: "Device not found" });
    const alerts = await Alert.find({ device: device._id }).sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ count: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch alerts", error: err.message });
  }
};