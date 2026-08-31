import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/bulk-entry-logs:
 *   get:
 *     summary: List bulk import history
 *     tags: [Reference data]
 *     responses:
 *       200: { description: All bulk entry log records. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.bulkEntryLog.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json({ items });
});
