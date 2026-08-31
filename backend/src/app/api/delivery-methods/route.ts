import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/delivery-methods:
 *   get:
 *     summary: List delivery methods
 *     tags: [Reference data]
 *     responses:
 *       200: { description: All delivery methods. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.deliveryMethod.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items });
});
