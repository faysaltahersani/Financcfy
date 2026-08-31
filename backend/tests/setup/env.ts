// Runs before every test file so src/lib/env.ts's Zod validation always has
// what it needs — tests never touch a real database or Redis instance, but
// the schema still requires these to be present and well-formed.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??= "mysql://test:test@localhost:3306/financcfy_test";
process.env.REDIS_URL ??= "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET ??= "test-access-secret-not-for-production";
process.env.JWT_REFRESH_SECRET ??= "test-refresh-secret-not-for-production";
