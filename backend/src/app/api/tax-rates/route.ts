import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/tax-rates:
 *   get:
 *     summary: List tax rates (for populating pickers elsewhere, e.g. the Customer form)
 *     tags: [Reference data]
 *     responses:
 *       200:
 *         description: All tax rates.
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const taxRates = await prisma.taxRate.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items: taxRates });
});
