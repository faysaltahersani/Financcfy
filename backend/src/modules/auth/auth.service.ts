import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiError";
import { hashPassword, verifyPassword } from "@/lib/password";
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from "@/lib/jwt";
import { ttlToSeconds } from "@/lib/cookies";
import { env } from "@/lib/env";
import type { LoginInput, RegisterInput } from "@/modules/auth/auth.schema";

export type AuthSession = {
  user: { id: string; email: string; name: string; role: string };
  accessToken: string;
  refreshToken: string;
};

function toSafeUser(user: { id: string; email: string; name: string; role: string }) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

async function issueSession(user: { id: string; email: string; name: string; role: string }): Promise<AuthSession> {
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + ttlToSeconds(env.JWT_REFRESH_TTL) * 1000),
    },
  });

  return { user: toSafeUser(user), accessToken, refreshToken };
}

/**
 * Open self-registration, defaulting new accounts to VIEWER. Promoting a
 * user to ADMIN/ACCOUNTANT — or the invite-a-teammate flow the frontend's
 * Members page expects — belongs to the future Members module; this is the
 * minimal real path to get an authenticated session working end to end.
 */
export async function registerUser(input: RegisterInput): Promise<AuthSession> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw ApiError.conflict("An account with this email already exists.");

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash: await hashPassword(input.password),
      name: input.name,
      mobile: input.mobile,
    },
  });

  return issueSession(user);
}

export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Same error for "no such user" and "wrong password" — don't leak which
  // one it was, that tells an attacker whether an email is registered.
  if (!user || !user.active) throw ApiError.unauthorized("Invalid email or password.");

  const valid = await verifyPassword(user.passwordHash, input.password);
  if (!valid) throw ApiError.unauthorized("Invalid email or password.");

  return issueSession(user);
}

/** Verifies + rotates a refresh token: the old one is revoked and a new
 * access/refresh pair is issued, so a leaked-but-since-rotated refresh
 * token is useless even if an attacker captured an old cookie value. */
export async function refreshSession(refreshToken: string): Promise<AuthSession> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized("Your session has expired. Please log in again.");
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw ApiError.unauthorized("Your session has expired. Please log in again.");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.active) throw ApiError.unauthorized();

  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

  return issueSession(user);
}

export async function logoutUser(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) return;
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || !user.active) throw ApiError.unauthorized();
  return toSafeUser(user);
}
