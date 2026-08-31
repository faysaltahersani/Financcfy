import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/purchase-transactions:
 *   get:
 *     summary: List purchase transactions (orders, bills, bill payments, receives, supplier credits)
 *     tags: [Purchases]
 *     responses:
 *       200: { description: All purchase transactions. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.purchaseTransaction.findMany({
    orderBy: { date: "desc" },
    include: { supplier: { select: { id: true, displayName: true, slug: true } }, project: { select: { id: true, name: true } }, lineItems: true },
  });
  return NextResponse.json({ items });
});
