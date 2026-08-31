import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody } from "@/lib/validate";
import { setAuthCookies } from "@/lib/cookies";
import { registerSchema } from "@/modules/auth/auth.schema";
import { registerUser } from "@/modules/auth/auth.service";

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Create a new account
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, name]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               name: { type: string }
 *               mobile: { type: string }
 *     responses:
 *       200:
 *         description: Account created and logged in.
 *       409:
 *         description: Email already registered.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const POST = withErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, registerSchema);
  const session = await registerUser(input);
  await setAuthCookies(session.accessToken, session.refreshToken);
  return NextResponse.json({ user: session.user });
});
