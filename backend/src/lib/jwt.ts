import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "@/lib/env";

/** Refresh tokens are stored in the DB by hash, never in plaintext — the
 * DB row is only used to check revocation, so the hash needs no salt. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Claims embedded in both access and refresh tokens. Keep this minimal —
 * it's echoed into every request; look up anything else from the DB. */
export type AuthTokenPayload = {
  sub: string; // user id
  email: string;
  role: string;
};

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"] });
}

export function signRefreshToken(payload: AuthTokenPayload): string {
  // jsonwebtoken's `iat` claim only has 1-second resolution, so two refresh
  // tokens signed for the same user within the same second (e.g. login
  // immediately followed by a refresh) would otherwise be byte-for-byte
  // identical -- and this app stores refresh tokens by hash under a unique
  // constraint, so the second insert would fail. A random jti guarantees
  // every issued refresh token is unique regardless of timing.
  return jwt.sign({ ...payload, jti: randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthTokenPayload;
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
}
