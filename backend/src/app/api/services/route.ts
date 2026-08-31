import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/services:
 *   get:
 *     summary: List services
 *     tags: [Products & Services]
 *     responses:
 *       200: { description: All services. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const services = await prisma.service.findMany({ orderBy: { name: "asc" }, include: { category: true } });
  return NextResponse.json({ items: services });
});
