import { Redis } from "ioredis";
import logger from "../utils/logger.js";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

let redisClient: Redis | null = null;
let isRedisAvailable = false;
let hasLoggedWarning = false;

export function getRedisConnectionOptions() {
  try {
    const url = new URL(REDIS_URL);
    return {
      host: url.hostname || "127.0.0.1",
      port: parseInt(url.port || "6379", 10),
      password: url.password || undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    };
  } catch {
    return {
      host: "127.0.0.1",
      port: 6379,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    };
  }
}

export function getRedisClient(): Redis | null {
  if (redisClient) return redisClient;

  try {
    const options = getRedisConnectionOptions();
    const client = new Redis({
      ...options,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 2) {
          if (!hasLoggedWarning) {
            logger.warn(
              `[Redis] Redis server at ${options.host}:${options.port} is unavailable. Using in-memory fallback queue for background jobs.`
            );
            hasLoggedWarning = true;
          }
          return null; // Stop reconnect loop to avoid log spam in local dev
        }
        return Math.min(times * 300, 1500);
      },
    });

    client.on("connect", () => {
      isRedisAvailable = true;
      hasLoggedWarning = false;
      logger.info(`[Redis] Connected successfully to ${options.host}:${options.port}`);
    });

    client.on("ready", () => {
      isRedisAvailable = true;
    });

    client.on("error", (err: any) => {
      isRedisAvailable = false;
      if (!hasLoggedWarning) {
        logger.warn(`[Redis] Error: ${err.message}. System is running with in-memory resilient fallback.`);
        hasLoggedWarning = true;
      }
    });

    client.on("close", () => {
      isRedisAvailable = false;
    });

    client.connect().catch((err: any) => {
      isRedisAvailable = false;
      if (!hasLoggedWarning) {
        logger.warn(
          `[Redis] Initial connection attempt: ${err.message}. Falling back to in-memory queue.`
        );
        hasLoggedWarning = true;
      }
    });

    redisClient = client;
    return redisClient;
  } catch (err: any) {
    logger.warn(`[Redis] Failed to initialize client: ${err?.message}`);
    return null;
  }
}

export function isRedisConnected(): boolean {
  return isRedisAvailable;
}
