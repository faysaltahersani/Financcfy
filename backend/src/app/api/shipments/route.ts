import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/shipments:
 *   get:
 *     summary: List shipments
 *     tags: [Sales]
 *     responses:
 *       200: { description: All shipments. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.shipment.findMany({
    orderBy: { date: "desc" },
    include: { customer: { select: { id: true, displayName: true } }, deliveryMethod: true },
  });
  return NextResponse.json({ items });
});
