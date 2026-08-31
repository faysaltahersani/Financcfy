/**
 * Processes jobs enqueued by emailQueue.ts (and any future queues added
 * the same way). Run as its own process, separate from the API server —
 * a slow email provider or a burst of jobs shouldn't compete with the
 * Next.js server for the same event loop. See ecosystem.config.js.
 *
 * Run with: npm run worker
 */
import { Worker } from "bullmq";
import { queueConnection } from "@/lib/queue/connection";
import { EMAIL_QUEUE_NAME } from "@/lib/queue/emailQueue";
import { getEmailProvider } from "@/lib/email";
import type { SendEmailInput } from "@/lib/email";

const worker = new Worker<SendEmailInput>(
  EMAIL_QUEUE_NAME,
  async (job) => {
    await getEmailProvider().send(job.data);
  },
  { connection: queueConnection }
);

worker.on("completed", (job) => console.log(`[queue:email] sent to ${job.data.to}`));
worker.on("failed", (job, error) => console.error(`[queue:email] failed for ${job?.data.to}:`, error.message));

console.log("Email worker started.");
