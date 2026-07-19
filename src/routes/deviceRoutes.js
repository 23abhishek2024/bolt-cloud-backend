import express from "express";
import {
  createDevice,
  deleteDevice,
  getDeviceAlerts,
  getDeviceById,
  getDevices,
  setThreshold,
  updateDevice,
} from "../controllers/deviceController.js";
import { getDeviceData, ingestData } from "../controllers/sensorDataController.js";
import { protect } from "../middleware/auth.js";
import { cacheMiddleware } from "../middleware/cache.js";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.use(protect);

router.post("/", createDevice);
router.get("/", cacheMiddleware(30), getDevices);
router.get("/:id", getDeviceById);
router.put("/:id", updateDevice);
router.delete("/:id", deleteDevice);

router.post("/:id/data", rateLimiter(10, 10), ingestData);
router.get("/:id/data", getDeviceData);

router.put("/:id/threshold", setThreshold);
router.get("/:id/alerts", getDeviceAlerts);

export default router;