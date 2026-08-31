"use client";

/**
 * Thin client for the real backend (../Backend) — the only place in this
 * app that knows the API lives on a different origin/port. Every call
 * sends the httpOnly auth cookie automatically (credentials: "include"),
 * which is what makes cross-origin login actually work in the browser.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  // 204/empty bodies (none of this API's routes use one today, but a
  // future DELETE-with-no-content route shouldn't crash on `.json()`).
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = data?.error ?? { code: "UNKNOWN", message: `Request failed with status ${response.status}` };
    throw new ApiClientError(response.status, error.code, error.message, error.details);
  }

  return data as T;
}

export const apiGet = <T>(path: string) => request<T>(path);
export const apiPost = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
export const apiPatch = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) });
export const apiDelete = <T>(path: string) => request<T>(path, { method: "DELETE" });
