import { z } from "zod";
import {
  CONTACT_LIMITS,
  EMAIL_PATTERN,
  asContactField,
  type ContactField,
} from "./contact-rules";

/** Strict schema for the visitor's contact form submission. Server-only. */
export const ContactMessage = z.strictObject({
  name: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.name.min)
    .max(CONTACT_LIMITS.name.max),
  email: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.email.max)
    .regex(EMAIL_PATTERN),
  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.message.min)
    .max(CONTACT_LIMITS.message.max),
  website: z.string().optional().default(""),
});

export type ContactMessage = z.infer<typeof ContactMessage>;

export type ContactParseResult =
  | { ok: true; message: ContactMessage }
  | { ok: false; fields: ContactField[] };

/** Parses unknown input and returns only field names on failure. */
export function parseContactMessage(input: unknown): ContactParseResult {
  const result = ContactMessage.safeParse(input);
  if (result.success) {
    return { ok: true, message: result.data };
  }

  const fields: ContactField[] = [];
  for (const issue of result.error.issues) {
    const field = asContactField(issue.path[0]);
    if (field !== null && !fields.includes(field)) {
      fields.push(field);
    }
  }
  return { ok: false, fields };
}
