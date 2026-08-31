import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { clearAuthCookies, readRefreshToken } from "@/lib/cookies";
import { logoutUser } from "@/modules/auth/auth.service";

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Log out and revoke the current refresh token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logged out.
 */
export const POST = withErrorHandling(async () => {
  const refreshToken = await readRefreshToken();
  await logoutUser(refreshToken);
  await clearAuthCookies();
  return NextResponse.json({ success: true });
});
