import type { ZodSchema, z } from "zod";
import { ApiError } from "@/lib/apiError";

/** Parses a Request's JSON body against a Zod schema, or throws a clean
 * 400 ApiError. Also rejects a request with no/invalid JSON body up front
 * instead of letting `request.json()` throw a raw SyntaxError past withErrorHandling's ZodError check. */
export async function parseJsonBody<S extends ZodSchema>(request: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw ApiError.badRequest("Request body must be valid JSON.");
  }
  return schema.parse(raw);
}

/** Parses a Request's `?a=1&b=2` query string against a Zod schema. */
export function parseSearchParams<S extends ZodSchema>(request: Request, schema: S): z.infer<S> {
  const url = new URL(request.url);
  const raw = Object.fromEntries(url.searchParams.entries());
  return schema.parse(raw);
}
