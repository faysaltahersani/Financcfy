import Redis from "ioredis";
import { env } from "@/lib/env";

// A module-level singleton — Next.js can hot-reload route modules in dev,
// so stash it on `global` to avoid opening a fresh connection per reload.
const globalForRedis = globalThis as unknown as { redis?: Redis };

export const redis =
  globalForRedis.redis ??
  new Redis(env.REDIS_URL, {
    // BullMQ requires this; harmless for plain cache usage too.
    maxRetriesPerRequest: null,
  });

if (env.NODE_ENV !== "production") globalForRedis.redis = redis;
