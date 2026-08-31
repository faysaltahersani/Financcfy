import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/journal:
 *   get:
 *     summary: List journal entries, each with its debit/credit lines
 *     tags: [Journal]
 *     responses:
 *       200: { description: All journal entries. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const entries = await prisma.journalEntry.findMany({
    orderBy: { date: "desc" },
    include: {
      customer: { select: { id: true, displayName: true } },
      supplier: { select: { id: true, displayName: true } },
      project: { select: { id: true, name: true } },
      lines: { include: { account: { select: { id: true, name: true, code: true } } } },
    },
  });
  return NextResponse.json({ items: entries });
});
