/** A stored file, addressed by an opaque key the driver understands
 * (a relative path for local storage, an object key for S3). */
export type StoredFile = {
  key: string;
  url: string;
  size: number;
  mimeType: string;
};

export interface StorageAdapter {
  /** Persists a file and returns where it landed. `folder` groups files
   * (e.g. "customers/attachments") without callers knowing the driver's layout. */
  put(folder: string, filename: string, data: Buffer, mimeType: string): Promise<StoredFile>;
  /** Removes a previously-stored file. Safe to call on a key that no longer exists. */
  remove(key: string): Promise<void>;
  /** A URL the file can be fetched from (public, or pre-signed for private buckets). */
  urlFor(key: string): Promise<string>;
}

import { env } from "@/lib/env";
import { LocalStorageAdapter } from "@/lib/storage/local";
import { S3StorageAdapter } from "@/lib/storage/s3";

let adapter: StorageAdapter | null = null;

/** Returns the configured storage driver (STORAGE_DRIVER=local|s3), built
 * once and reused — swap drivers by changing one env var, no code changes. */
export function getStorage(): StorageAdapter {
  if (!adapter) {
    adapter = env.STORAGE_DRIVER === "s3" ? new S3StorageAdapter() : new LocalStorageAdapter();
  }
  return adapter;
}
