import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This project is an API-only backend: no pages, only Route Handlers under src/app/api.
  reactStrictMode: true,
  serverExternalPackages: ["@prisma/client", "argon2"],
  // Backend/ is a deliberately separate project (its own package.json and
  // lockfile) that happens to live inside the frontend's repo folder, not
  // a workspace of it — pin the root explicitly so Turbopack doesn't guess
  // wrong from the sibling lockfile one level up.
  turbopack: {
    root: __dirname,
  },
  experimental: {
    // Next 16's Proxy layer buffers every request body (since src/proxy.ts
    // runs on every /api/* route for CORS) and silently truncates past this
    // limit -- default is 10MB, the exact same value as this app's own
    // attachment-upload size limit (see MAX_FILE_BYTES in the attachments
    // routes). That collision meant an oversized upload got truncated
    // mid-multipart-boundary by the proxy layer before this app's own
    // clean 400 rejection ever ran, crashing the FormData parser with a
    // confusing 500 instead (found via QA negative-testing an 11MB file).
    // Set comfortably above the app limit so real oversized uploads always
    // reach the app's own validation intact.
    proxyClientMaxBodySize: "15mb",
  },
};

export default nextConfig;
