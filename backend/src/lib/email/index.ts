export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export interface EmailProvider {
  send(input: SendEmailInput): Promise<void>;
}

import { SmtpEmailProvider } from "@/lib/email/smtp";

let provider: EmailProvider | null = null;

/** SMTP is the only implementation today (as specced). To move to an API
 * based provider (Resend, SES, Postmark, ...) later, add a class implementing
 * EmailProvider and switch what's constructed here — no caller changes. */
export function getEmailProvider(): EmailProvider {
  if (!provider) provider = new SmtpEmailProvider();
  return provider;
}
