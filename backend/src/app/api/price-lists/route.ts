import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/price-lists:
 *   get:
 *     summary: List price lists (for populating pickers elsewhere, e.g. the Customer form)
 *     tags: [Reference data]
 *     responses:
 *       200:
 *         description: All price lists.
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const priceLists = await prisma.priceList.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items: priceLists });
});
