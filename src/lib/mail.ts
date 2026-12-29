import { Resend } from "resend";
import type { ContactMessage } from "./contact-schema";
import type { ResolvedContactConfig } from "./env";
import { recordMockMail, type MockMail } from "./mock-state";

/** Removes CR and LF from values used in mail headers. */
export function stripCrLf(value: string): string {
  return value.replace(/[\r\n]/g, "");
}

/** Builds the plain-text notification mail; no html part is ever created. */
export function buildContactMail(
  config: ResolvedContactConfig,
  message: ContactMessage,
): MockMail {
  return {
    from: stripCrLf(config.mail.from),
    to: stripCrLf(config.mail.to),
    replyTo: stripCrLf(message.email),
    subject: `Portfolio contact: ${stripCrLf(message.name)}`,
    text: `Name: ${message.name}\nEmail: ${message.email}\n\n${message.message}\n`,
  };
}

/**
 * Sends the contact mail through Resend (or records it in the mock store).
 * Throws on provider failure; callers must not expose the error to visitors.
 */
export async function sendContactMail(
  config: ResolvedContactConfig,
  message: ContactMessage,
): Promise<void> {
  const mail = buildContactMail(config, message);

  if (config.mail.provider === "mock") {
    recordMockMail(mail);
    return;
  }

  const resend = new Resend(config.mail.apiKey);
  const result = await resend.emails.send({
    from: mail.from,
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
  });

  if (result.error) {
    throw new Error("mail_send_failed");
  }
}
