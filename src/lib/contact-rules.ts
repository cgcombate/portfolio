/**
 * Contact form rules, limits, and shared validation messages.
 * Client-safe: no zod, no Node APIs. The server schema in contact-schema.ts
 * enforces the same limits.
 */

export const CONTACT_LIMITS = {
  name: { min: 1, max: 80 },
  email: { max: 254 },
  message: { min: 10, max: 2000 },
} as const;

/** Maximum POST /api/contact body size in bytes, counted while reading. */
export const MAX_BODY_BYTES = 8 * 1024;

export const CLIENT_LIMIT = 5;
export const CLIENT_WINDOW_MS = 10 * 60 * 1000;
export const GLOBAL_LIMIT = 50;
export const GLOBAL_WINDOW_MS = 24 * 60 * 60 * 1000;

export const CONTACT_FIELDS = ["name", "email", "message", "website"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

/** Same address pattern zod v4 uses for z.email(), shared with the client form. */
export const EMAIL_PATTERN =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export const CONTACT_MESSAGES = {
  nameRequired: "enter your name.",
  nameTooLong: `name must be ${CONTACT_LIMITS.name.max} characters or fewer.`,
  emailRequired: "enter your email.",
  emailTooLong: `email must be ${CONTACT_LIMITS.email.max} characters or fewer.`,
  emailInvalid: "enter a valid email address.",
  messageRequired: "enter a message.",
  messageTooShort: `message must be at least ${CONTACT_LIMITS.message.min} characters.`,
  messageTooLong: `message must be ${CONTACT_LIMITS.message.max} characters or fewer.`,
} as const;

export interface ContactDraft {
  name: string;
  email: string;
  message: string;
}

export type ContactDraftField = keyof ContactDraft;

export type ContactFieldErrors = Partial<Record<ContactDraftField, string>>;

export function asContactField(value: unknown): ContactField | null {
  return CONTACT_FIELDS.find((field) => field === value) ?? null;
}

/** Validates the visitor's fields client-side with the same rules as the API. */
export function validateContactFields(draft: ContactDraft): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = draft.name.trim();
  if (name.length === 0) {
    errors.name = CONTACT_MESSAGES.nameRequired;
  } else if (name.length > CONTACT_LIMITS.name.max) {
    errors.name = CONTACT_MESSAGES.nameTooLong;
  }

  const email = draft.email.trim();
  if (email.length === 0) {
    errors.email = CONTACT_MESSAGES.emailRequired;
  } else if (email.length > CONTACT_LIMITS.email.max) {
    errors.email = CONTACT_MESSAGES.emailTooLong;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = CONTACT_MESSAGES.emailInvalid;
  }

  const message = draft.message.trim();
  if (message.length === 0) {
    errors.message = CONTACT_MESSAGES.messageRequired;
  } else if (message.length < CONTACT_LIMITS.message.min) {
    errors.message = CONTACT_MESSAGES.messageTooShort;
  } else if (message.length > CONTACT_LIMITS.message.max) {
    errors.message = CONTACT_MESSAGES.messageTooLong;
  }

  return errors;
}
