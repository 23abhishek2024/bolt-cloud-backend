import redisClient from "../config/redis.js";

export const cacheMiddleware = (ttlSeconds = 30) => {
  return async (req, res, next) => {
    const cacheKey = `cache:${req.user._id}:${req.originalUrl}`;

    try {
      const cached = await redisClient.get(cacheKey);

      if (cached) {
        return res.status(200).json({ ...cached, fromCache: true });
      }

      const originalJson = res.json.bind(res);
      res.json = (body) => {
        redisClient.set(cacheKey, body, { ex: ttlSeconds }).catch((err) => {
          console.error("Failed to cache response:", err.message);
        });
        return originalJson(body);
      };

      next();
    } catch (err) {
      console.error("Cache middleware error:", err.message);
      next();
    }
  };
};

export const invalidateUserCache = async (userId) => {
  try {
    const keys = await redisClient.keys(`cache:${userId}:*`);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  } catch (err) {
    console.error("Failed to invalidate cache:", err.message);
  }
};