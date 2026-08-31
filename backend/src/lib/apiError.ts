import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

/** A known, expected failure (bad input, missing resource, auth failure) —
 * as opposed to a genuine bug, which should surface as a 500 with logging. */
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message: string, details?: unknown) {
    return new ApiError(400, "BAD_REQUEST", message, details);
  }
  static unauthorized(message = "Authentication required.") {
    return new ApiError(401, "UNAUTHORIZED", message);
  }
  static forbidden(message = "You don't have permission to do that.") {
    return new ApiError(403, "FORBIDDEN", message);
  }
  static notFound(message = "Not found.") {
    return new ApiError(404, "NOT_FOUND", message);
  }
  static conflict(message: string) {
    return new ApiError(409, "CONFLICT", message);
  }
}

function errorBody(status: number, code: string, message: string, details?: unknown) {
  return NextResponse.json({ error: { code, message, details } }, { status });
}

/**
 * Wraps a Route Handler so every thrown error becomes a consistent JSON
 * error response instead of an unhandled-exception stack trace leaking to
 * the client. Use it around every handler:
 *
 *   export const GET = withErrorHandling(async (req) => { ... })
 */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ApiError) {
        return errorBody(error.status, error.code, error.message, error.details);
      }
      if (error instanceof ZodError) {
        return errorBody(400, "VALIDATION_ERROR", "Request data failed validation.", error.flatten());
      }
      // Known Prisma failure modes are caused by bad *input* (a reference
      // to a row that doesn't exist, a value that collides with a unique
      // constraint we didn't already check by hand) -- not server bugs.
      // Found by QA negative-testing: an invalid projectId/taxRateId was
      // 500ing instead of cleanly 400ing, because these were falling
      // through to the generic handler below.
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2003") {
          const field = (error.meta?.constraint as string[] | undefined)?.[0] ?? "a related record";
          return errorBody(400, "INVALID_REFERENCE", `${field} does not refer to an existing record.`);
        }
        if (error.code === "P2002") {
          const fields = (error.meta?.target as string[] | undefined)?.join(", ") ?? "a field";
          return errorBody(409, "CONFLICT", `A record with this ${fields} already exists.`);
        }
        if (error.code === "P2025") {
          return errorBody(404, "NOT_FOUND", "Not found.");
        }
      }
      // Anything else is an unexpected bug — log the real error server-side,
      // but never leak internals (stack traces, SQL, etc.) to the client.
      console.error("Unhandled API error:", error);
      return errorBody(500, "INTERNAL_ERROR", "Something went wrong on our end.");
    }
  };
}
