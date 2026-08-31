import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/employees:
 *   get:
 *     summary: List employees (distinct from Users -- tracks who expenses/deliveries are attributed to, not who can log in)
 *     tags: [Reference data]
 *     responses:
 *       200: { description: All employees. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const items = await prisma.employee.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items });
});
