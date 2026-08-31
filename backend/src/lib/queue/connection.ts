import Redis from "ioredis";
import { env } from "@/lib/env";

/** BullMQ needs `maxRetriesPerRequest: null` on its Redis connection (it
 * manages retries itself) — a plain cache client (src/lib/redis.ts) doesn't
 * need that restriction, so this is a separate connection, not the shared one. */
function createQueueConnection() {
  return new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
}

const globalForQueue = globalThis as unknown as { queueRedis?: Redis };

/** Pass this to every `new Queue(...)`, `new Worker(...)` and `new QueueEvents(...)`. */
export const queueConnection = globalForQueue.queueRedis ?? createQueueConnection();

if (env.NODE_ENV !== "production") globalForQueue.queueRedis = queueConnection;
