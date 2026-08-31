import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { getUserById } from "@/modules/auth/auth.service";

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get the currently logged-in user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: The current user.
 *       401:
 *         description: Not logged in.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const GET = withErrorHandling(async () => {
  const session = await requireAuth();
  const user = await getUserById(session.sub);
  return NextResponse.json({ user });
});
