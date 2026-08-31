import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody } from "@/lib/validate";
import { setAuthCookies } from "@/lib/cookies";
import { loginSchema } from "@/modules/auth/auth.schema";
import { loginUser } from "@/modules/auth/auth.service";

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in with email and password
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Logged in — sets httpOnly access/refresh cookies.
 *       401:
 *         description: Invalid email or password.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const POST = withErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, loginSchema);
  const session = await loginUser(input);
  await setAuthCookies(session.accessToken, session.refreshToken);
  return NextResponse.json({ user: session.user });
});
