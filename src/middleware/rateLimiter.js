import redisClient from "../config/redis.js";

export const rateLimiter = (maxRequests = 10, windowSeconds = 10) => {
  return async (req, res, next) => {
    const deviceId = req.params.id;
    const key = `ratelimit:device:${deviceId}`;
    try {
      const currentCount = await redisClient.incr(key);
      if (currentCount === 1) {
        await redisClient.expire(key, windowSeconds);
      }
      if (currentCount > maxRequests) {
        const ttl = await redisClient.ttl(key);
        return res.status(429).json({
          message: `Rate limit exceeded. Max ${maxRequests} requests per ${windowSeconds}s.`,
          retryAfterSeconds: ttl,
        });
      }
      next();
    } catch (err) {
      console.error("Rate limiter error:", err.message);
      next();
    }
  };
};