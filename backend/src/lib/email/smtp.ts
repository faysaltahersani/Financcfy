import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";
import type { EmailProvider, SendEmailInput } from "@/lib/email";

export class SmtpEmailProvider implements EmailProvider {
  private transporter: Transporter | null = null;

  private getTransporter(): Transporter {
    if (!env.SMTP_HOST) {
      throw new Error("SMTP_HOST is not configured. Set SMTP_HOST/SMTP_USER/SMTP_PASS in .env to send email.");
    }
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      });
    }
    return this.transporter;
  }

  async send(input: SendEmailInput): Promise<void> {
    await this.getTransporter().sendMail({
      from: env.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
  }
}
