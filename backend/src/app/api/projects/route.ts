import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/projects:
 *   get:
 *     summary: List active projects (for populating pickers elsewhere, e.g. the Customer form)
 *     tags: [Reference data]
 *     responses:
 *       200:
 *         description: All projects.
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const projects = await prisma.project.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items: projects });
});
