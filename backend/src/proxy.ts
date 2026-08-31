import { NextResponse, type NextRequest } from "next/server";

// Next.js 16 renamed `middleware.ts` to `proxy.ts` (same mechanism, new
// name/export) — see node_modules/next/dist/docs/.../proxy.md.

const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(",").map((o) => o.trim());

const corsHeaders = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  // Required alongside a credentialed origin so browsers accept
  // cookie-based auth from the frontend app running on a different port.
  "Access-Control-Allow-Credentials": "true",
};

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin") ?? "";
  const isAllowedOrigin = allowedOrigins.includes(origin);

  if (request.method === "OPTIONS") {
    return NextResponse.json({}, { headers: { ...(isAllowedOrigin && { "Access-Control-Allow-Origin": origin }), ...corsHeaders } });
  }

  const response = NextResponse.next();
  if (isAllowedOrigin) response.headers.set("Access-Control-Allow-Origin", origin);
  for (const [key, value] of Object.entries(corsHeaders)) response.headers.set(key, value);
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
