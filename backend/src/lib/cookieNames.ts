// Split out from cookies.ts (which imports next/headers, a Next.js
// request-scoped API) so plain Node processes outside Next's request
// lifecycle — src/socket-server.ts, src/lib/queue/worker.ts — can share
// the same cookie names without pulling in next/headers.
export const ACCESS_COOKIE = "financcfy_access";
export const REFRESH_COOKIE = "financcfy_refresh";
