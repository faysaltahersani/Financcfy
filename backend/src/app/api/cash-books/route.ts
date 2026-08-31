import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/cash-books:
 *   get:
 *     summary: List cash books, each with its settings
 *     tags: [Cash books]
 *     responses:
 *       200: { description: All cash books. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const cashBooks = await prisma.cashBook.findMany({ orderBy: { name: "asc" }, include: { settings: true } });
  return NextResponse.json({ items: cashBooks });
});
