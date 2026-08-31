import { NextResponse } from "next/server";
import { withErrorHandling, ApiError } from "@/lib/apiError";
import { readRefreshToken, setAuthCookies } from "@/lib/cookies";
import { refreshSession } from "@/modules/auth/auth.service";

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Exchange the refresh-token cookie for a new access token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: New access/refresh cookies set.
 *       401:
 *         description: Missing or expired refresh token.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const POST = withErrorHandling(async () => {
  const refreshToken = await readRefreshToken();
  if (!refreshToken) throw ApiError.unauthorized();

  const session = await refreshSession(refreshToken);
  await setAuthCookies(session.accessToken, session.refreshToken);
  return NextResponse.json({ user: session.user });
});
