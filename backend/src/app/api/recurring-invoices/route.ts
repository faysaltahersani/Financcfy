import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/recurring-invoices:
 *   get:
 *     summary: List recurring invoice schedules
 *     tags: [Sales]
 *     responses:
 *       200: { description: All recurring invoices. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.recurringInvoice.findMany({
    orderBy: { nextDate: "asc" },
    include: { customer: { select: { id: true, displayName: true } } },
  });
  return NextResponse.json({ items });
});
