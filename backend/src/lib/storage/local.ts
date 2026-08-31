import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";
import type { StorageAdapter, StoredFile } from "@/lib/storage";

/** Writes files to disk under STORAGE_LOCAL_DIR. Fine for a single-server
 * deployment; swap to S3StorageAdapter once you're running more than one
 * app instance (local disk isn't shared across servers). */
export class LocalStorageAdapter implements StorageAdapter {
  private baseDir: string;

  constructor() {
    // STORAGE_LOCAL_DIR is an env-configured runtime path, not a static
    // asset — turbopackIgnore keeps Turbopack from tracing/bundling it.
    this.baseDir = path.resolve(/* turbopackIgnore: true */ process.cwd(), env.STORAGE_LOCAL_DIR);
  }

  async put(folder: string, filename: string, data: Buffer, mimeType: string): Promise<StoredFile> {
    const safeName = `${randomUUID()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const relativeKey = path.posix.join(folder, safeName);
    const absolutePath = path.join(this.baseDir, folder, safeName);

    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, data);

    return { key: relativeKey, url: await this.urlFor(relativeKey), size: data.byteLength, mimeType };
  }

  async remove(key: string): Promise<void> {
    try {
      await unlink(path.join(this.baseDir, key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  async urlFor(key: string): Promise<string> {
    // Served by the /api/files/[...key] route handler (see that route for
    // the auth check gating access to uploaded files).
    return `${env.APP_URL}/api/files/${key}`;
  }
}
