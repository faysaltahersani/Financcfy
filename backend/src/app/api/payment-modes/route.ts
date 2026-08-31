import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/payment-modes:
 *   get:
 *     summary: List payment modes
 *     tags: [Reference data]
 *     responses:
 *       200: { description: All payment modes. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.paymentMode.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items });
});
