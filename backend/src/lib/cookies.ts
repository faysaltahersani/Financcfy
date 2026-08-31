import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/cookieNames";

export { ACCESS_COOKIE, REFRESH_COOKIE };

/** Turns "15m" / "30d" style JWT_TTL strings into seconds for the cookie's
 * maxAge, so the cookie always expires in step with the token it holds. */
export function ttlToSeconds(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return 15 * 60; // fallback: 15 minutes
  const value = Number(match[1]);
  const unit = match[2];
  const multiplier = { s: 1, m: 60, h: 3600, d: 86400 }[unit as "s" | "m" | "h" | "d"];
  return value * multiplier;
}

async function setAuthCookie(name: string, value: string, maxAgeSeconds: number) {
  const store = await cookies();
  store.set(name, value, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  await setAuthCookie(ACCESS_COOKIE, accessToken, ttlToSeconds(env.JWT_ACCESS_TTL));
  await setAuthCookie(REFRESH_COOKIE, refreshToken, ttlToSeconds(env.JWT_REFRESH_TTL));
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function readAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value;
}

export async function readRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value;
}
