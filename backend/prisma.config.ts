import path from "node:path";
import { defineConfig } from "prisma/config";

// Replaces the deprecated package.json#prisma config block (removed in
// Prisma 7). Loads .env before Prisma CLI commands run so `prisma migrate`/
// `prisma studio` see DATABASE_URL without needing --env-file every time.
import "dotenv/config";

// Schema/migrations/seed live in ../DB (this repo keeps database code
// separate from application code) rather than the usual ./prisma.
export default defineConfig({
  schema: path.join("..", "DB", "prisma", "schema.prisma"),
  migrations: {
    seed: "tsx ../DB/prisma/seed.ts",
  },
});
