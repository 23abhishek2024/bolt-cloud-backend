import { Redis } from "@upstash/redis";

const redisClient = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

redisClient
  .ping()
  .then(() => console.log("Redis (Upstash REST) connected"))
  .catch((err) => console.error("Redis connection error:", err.message));

export default redisClient;