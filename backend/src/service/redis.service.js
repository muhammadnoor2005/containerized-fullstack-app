import { createClient } from "redis";
import { config } from "./config.service.js";

export const redis = createClient({ url: config.redisUrl });

export function connectRedis() {
  return redis.connect();
}

export function closeRedis() {
  return redis.quit();
}

export function checkRedis() {
  return redis.ping();
}

export function getRedisEventCount() {
  return redis.get("practice:event-count");
}

export async function trackPracticeEvent(eventId) {
  const count = await redis.incr("practice:event-count");
  await redis.set("practice:last-event-id", eventId);
  return count;
}
