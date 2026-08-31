import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/chart-of-accounts:
 *   get:
 *     summary: Get the full chart of accounts as a tree (types -> categories -> accounts)
 *     tags: [Chart of accounts]
 *     description: >
 *       Account.balance is intentionally not a stored column (see prisma/schema.prisma) --
 *       this returns openingBalance per account; a running balance is
 *       openingBalance plus the sum of its journal lines (debit - credit for
 *       a debit-normal account, credit - debit for a credit-normal one).
 *     responses:
 *       200: { description: The chart of accounts tree. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const accountTypes = await prisma.accountType.findMany({
    orderBy: { codeMin: "asc" },
    include: {
      categories: {
        orderBy: { codeMin: "asc" },
        include: { accounts: { orderBy: { code: "asc" } } },
      },
    },
  });
  return NextResponse.json({ items: accountTypes });
});
