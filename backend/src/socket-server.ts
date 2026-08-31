/**
 * Real-time (Socket.IO), run as its own small process rather than bolted
 * onto the Next.js app. Next's Route Handlers are request/response, not
 * long-lived connections — Vercel/serverless deployments can't hold a
 * socket open at all, and even self-hosted, mixing a stateful WebSocket
 * server into the same process as the request-per-invocation API server
 * is the wrong shape. This is the standard, correct pattern: a lightweight
 * dedicated process, reachable at its own port (proxied under a path by
 * Nginx in production — see nginx.conf.example), run alongside the main
 * API under PM2 (see ecosystem.config.js) so both start with one command.
 *
 * Run with: npm run socket-server
 */
import { createServer } from "node:http";
import { Server } from "socket.io";
import { env } from "@/lib/env";
import { verifyAccessToken } from "@/lib/jwt";
import { ACCESS_COOKIE } from "@/lib/cookieNames";

const httpServer = createServer();

const io = new Server(httpServer, {
  cors: { origin: env.CORS_ORIGINS, credentials: true },
});

// Reads the same httpOnly access-token cookie the REST API uses, so a
// logged-in browser session authenticates the socket automatically.
io.use((socket, next) => {
  const cookieHeader = socket.handshake.headers.cookie ?? "";
  const match = new RegExp(`${ACCESS_COOKIE}=([^;]+)`).exec(cookieHeader);
  if (!match) return next(new Error("Unauthorized"));

  try {
    const user = verifyAccessToken(decodeURIComponent(match[1] ?? ""));
    socket.data.user = user;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const user = socket.data.user as { sub: string; email: string };
  console.log(`[socket] connected: ${user.email}`);

  // Example real-time channel: per-user room for live notifications (an
  // invoice paid, a low-balance warning, ...) — emit to `user:${userId}`
  // from anywhere in the REST API (or a BullMQ worker) to push it here.
  socket.join(`user:${user.sub}`);

  socket.on("disconnect", () => {
    console.log(`[socket] disconnected: ${user.email}`);
  });
});

httpServer.listen(env.SOCKET_PORT, () => {
  console.log(`Socket.IO server listening on port ${env.SOCKET_PORT}`);
});
