import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

/**
 * @openapi
 * /api/members:
 *   get:
 *     summary: List members (real logged-in Users) and pending Invitations -- the two tabs the frontend's Members page expects
 *     tags: [Members]
 *     responses:
 *       200: { description: Active members and pending invitations. }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const [members, invitations] = await Promise.all([
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, email: true, name: true, mobile: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.invitation.findMany({
      where: { status: "PENDING" },
      include: { invitedBy: { select: { id: true, name: true } } },
      orderBy: { invitedAt: "desc" },
    }),
  ]);
  return NextResponse.json({ members, invitations });
});
