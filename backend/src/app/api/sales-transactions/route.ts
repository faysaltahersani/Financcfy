import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/sales-transactions:
 *   get:
 *     summary: List sales transactions (estimates, orders, invoices, payments, receipts, credit/return notes)
 *     tags: [Sales]
 *     responses:
 *       200: { description: All sales transactions. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.salesTransaction.findMany({
    orderBy: { date: "desc" },
    include: { customer: { select: { id: true, displayName: true, slug: true } }, lineItems: true },
  });
  return NextResponse.json({ items });
});
