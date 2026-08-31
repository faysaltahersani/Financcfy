import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";
import type { StorageAdapter, StoredFile } from "@/lib/storage";

/** Any S3-compatible object store: AWS S3 itself, Cloudflare R2, MinIO,
 * DigitalOcean Spaces, Backblaze B2, etc. — set S3_ENDPOINT for non-AWS. */
export class S3StorageAdapter implements StorageAdapter {
  private client: S3Client;
  private bucket: string;

  constructor() {
    if (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
      throw new Error("STORAGE_DRIVER=s3 requires S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY to be set.");
    }
    this.bucket = env.S3_BUCKET;
    this.client = new S3Client({
      region: env.S3_REGION ?? "auto",
      endpoint: env.S3_ENDPOINT,
      forcePathStyle: Boolean(env.S3_ENDPOINT), // required by most non-AWS S3-compatible providers
      credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
    });
  }

  async put(folder: string, filename: string, data: Buffer, mimeType: string): Promise<StoredFile> {
    const safeName = `${randomUUID()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const key = `${folder}/${safeName}`;

    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: data, ContentType: mimeType }));

    return { key, url: await this.urlFor(key), size: data.byteLength, mimeType };
  }

  async remove(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  async urlFor(key: string): Promise<string> {
    if (env.S3_PUBLIC_BASE_URL) return `${env.S3_PUBLIC_BASE_URL.replace(/\/$/, "")}/${key}`;
    // No public base URL configured (private bucket) — callers needing a
    // temporary signed URL should use getSignedUrl(this.client, new GetObjectCommand(...))
    // from @aws-sdk/s3-request-presigner. Kept out of the default dependency
    // list until a caller actually needs private-bucket downloads.
    return `s3://${this.bucket}/${key}`;
  }
}

// Re-exported so a future signed-URL helper doesn't need a second import line.
export { GetObjectCommand };
