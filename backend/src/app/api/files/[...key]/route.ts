import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { ApiError, withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ key: string[] }> };

/**
 * Serves locally-stored attachment files (STORAGE_DRIVER=local). Looks the
 * key up in the Attachment table rather than reading any path a caller
 * asks for — that's both the access-control check (only real, known
 * attachments are servable) and how the correct mimeType is recovered,
 * since the URL alone doesn't carry it.
 *
 * Not documented in the Swagger spec on purpose: it's a file stream, not a
 * JSON API resource, and (unlike S3/CDN URLs) requires the same auth cookie
 * as the rest of the API rather than being a shareable public link.
 */
export const GET = withErrorHandling(async (_request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { key } = await params;
  const storageKey = key.join("/");

  const attachment = await prisma.attachment.findFirst({ where: { storageKey } });
  if (!attachment) throw ApiError.notFound("File not found.");

  // Both calls take a runtime (env-configured / DB-looked-up) path, not a
  // static asset — turbopackIgnore keeps Turbopack from tracing/bundling it.
  const absolutePath = path.join(/* turbopackIgnore: true */ process.cwd(), env.STORAGE_LOCAL_DIR, storageKey);
  const data = await readFile(/* turbopackIgnore: true */ absolutePath);

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": attachment.mimeType,
      "Content-Disposition": `inline; filename="${encodeURIComponent(attachment.filename)}"`,
    },
  });
});
