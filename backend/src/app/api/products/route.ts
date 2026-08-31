import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: List products
 *     tags: [Products & Services]
 *     responses:
 *       200: { description: All products. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const products = await prisma.product.findMany({ orderBy: { name: "asc" }, include: { category: true } });
  return NextResponse.json({ items: products });
});
