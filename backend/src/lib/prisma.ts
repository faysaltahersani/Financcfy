import { PrismaClient } from "@prisma/client";

// A module-level singleton — Next.js hot-reloads route modules in dev,
// which would otherwise open a fresh MySQL connection pool on every save.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
