import { Queue } from "bullmq";
import { queueConnection } from "@/lib/queue/connection";
import type { SendEmailInput } from "@/lib/email";

export const EMAIL_QUEUE_NAME = "email";

export const emailQueue = new Queue<SendEmailInput>(EMAIL_QUEUE_NAME, { connection: queueConnection });

/** Enqueues an email instead of sending it inline — so a slow/flaky SMTP
 * provider never makes an API request (e.g. "create invoice") wait on it. */
export async function enqueueEmail(input: SendEmailInput) {
  await emailQueue.add("send", input, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  });
}
