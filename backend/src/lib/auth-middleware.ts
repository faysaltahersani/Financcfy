import { ApiError } from "@/lib/apiError";
import { readAccessToken } from "@/lib/cookies";
import { verifyAccessToken, type AuthTokenPayload } from "@/lib/jwt";

/** Call at the top of any protected Route Handler. Throws a 401 ApiError
 * (caught by withErrorHandling) if there's no valid access-token cookie. */
export async function requireAuth(): Promise<AuthTokenPayload> {
  const token = await readAccessToken();
  if (!token) throw ApiError.unauthorized();
  try {
    return verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized("Your session has expired. Please log in again.");
  }
}

/** Call after requireAuth() when a route is restricted to specific roles. */
export function requireRole(user: AuthTokenPayload, ...allowed: string[]) {
  if (!allowed.includes(user.role)) throw ApiError.forbidden();
}
