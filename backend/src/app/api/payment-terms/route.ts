import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/payment-terms:
 *   get:
 *     summary: List payment terms
 *     tags: [Reference data]
 *     responses:
 *       200: { description: All payment terms. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.paymentTerm.findMany({ orderBy: { days: "asc" } });
  return NextResponse.json({ items });
});
