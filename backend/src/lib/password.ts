import argon2 from "argon2";

/**
 * Password hashing, isolated behind two functions so the algorithm can be
 * swapped without touching any caller.
 *
 * Argon2id is the default (OWASP's current recommendation, and what was
 * asked for). If your deployment target can't build argon2's native
 * addon (some locked-down hosts lack a C++ toolchain), swap this file's
 * internals for `bcryptjs` (pure JS, no native build step) — the two
 * exported function signatures below don't need to change:
 *
 *   import bcrypt from "bcryptjs";
 *   export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);
 *   export const verifyPassword = (hash: string, plain: string) => bcrypt.compare(plain, hash);
 */
export async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, { type: argon2.argon2id });
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    // A malformed/foreign hash string throws rather than returning false —
    // treat that the same as "wrong password" instead of a 500.
    return false;
  }
}
