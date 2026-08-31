export type SendSmsInput = {
  to: string; // E.164, e.g. +8801XXXXXXXXX
  message: string;
};

export interface SmsProvider {
  send(input: SendSmsInput): Promise<void>;
}

import { env } from "@/lib/env";

/**
 * Generic HTTP SMS gateway adapter. Deliberately provider-agnostic: the
 * spec says "SMS Gateway API" without naming one, and most gateways used in
 * Bangladesh (SSL Wireless, Alpha SMS, BulkSMSBD, ...) as well as global
 * ones (Twilio, Vonage) expose a simple POST-with-API-key endpoint. Point
 * SMS_API_URL/SMS_API_KEY at whichever gateway you contract with; if that
 * gateway needs a different request shape than the generic one below,
 * adjust the body in send() — the SmsProvider interface stays the same for
 * every caller.
 */
class HttpGatewaySmsProvider implements SmsProvider {
  async send(input: SendSmsInput): Promise<void> {
    if (!env.SMS_API_URL || !env.SMS_API_KEY) {
      // No gateway configured yet — log instead of failing the calling
      // request outright, since SMS is usually a secondary notification
      // channel (e.g. alongside an email that already went out).
      console.warn(`[sms] SMS_API_URL/SMS_API_KEY not configured — would have sent to ${input.to}: ${input.message}`);
      return;
    }
    const response = await fetch(env.SMS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.SMS_API_KEY}` },
      body: JSON.stringify({ to: input.to, message: input.message, sender_id: env.SMS_SENDER_ID }),
    });
    if (!response.ok) {
      throw new Error(`SMS gateway responded with ${response.status}: ${await response.text()}`);
    }
  }
}

let provider: SmsProvider | null = null;

export function getSmsProvider(): SmsProvider {
  if (!provider) provider = new HttpGatewaySmsProvider();
  return provider;
}
