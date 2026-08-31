import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/currencies:
 *   get:
 *     summary: List currencies (for populating pickers elsewhere, e.g. the Customer form)
 *     tags: [Reference data]
 *     responses:
 *       200:
 *         description: All currencies.
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const currencies = await prisma.currency.findMany({ orderBy: { code: "asc" } });
  return NextResponse.json({ items: currencies });
});
