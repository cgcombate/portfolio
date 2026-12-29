"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  CONTACT_LIMITS,
  CONTACT_MESSAGES,
  validateContactFields,
  type ContactDraft,
  type ContactDraftField,
  type ContactFieldErrors,
} from "@/lib/contact-rules";
import { CopyEmail } from "./copy-email";

interface ContactFormProps {
  email: string;
}

type FormStatus = "idle" | "sending" | "sent" | "failed" | "rate_limited";

const EMPTY_DRAFT: ContactDraft = { name: "", email: "", message: "" };

const STATUS_MESSAGES = {
  sending: "sending message...",
  sent: "message sent.",
  failed:
    "message not sent. try again, or use [copy email] to email me directly.",
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function readRetryAfter(header: string | null): number | null {
  if (header === null) return null;
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

function formatWait(seconds: number): string {
  if (seconds >= 60) {
    const minutes = Math.ceil(seconds / 60);
    return minutes === 1 ? "1 minute" : `${minutes} minutes`;
  }
  const rounded = Math.max(1, Math.ceil(seconds));
  return rounded === 1 ? "1 second" : `${rounded} seconds`;
}

function mapServerFieldErrors(fields: string[]): ContactFieldErrors {
  const next: ContactFieldErrors = {};
  for (const field of fields) {
    if (field === "name") next.name = CONTACT_MESSAGES.nameRequired;
    else if (field === "email") next.email = CONTACT_MESSAGES.emailInvalid;
    else if (field === "message") next.message = CONTACT_MESSAGES.messageRequired;
  }
  return next;
}

/**
 * Contact form for the home page: validates with the shared rules, posts JSON
 * to /api/contact, announces state through a live region, and keeps the
 * visitor's text on failure or rate limit.
 */
export function ContactForm({ email }: ContactFormProps) {
  const draftRef = useRef<ContactDraft>(EMPTY_DRAFT);
  const submittingRef = useRef(false);
  const [draft, setDraft] = useState<ContactDraft>(EMPTY_DRAFT);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | null>(
    null,
  );

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  function focusFirstError(fieldErrors: ContactFieldErrors) {
    if (fieldErrors.name !== undefined) nameRef.current?.focus();
    else if (fieldErrors.email !== undefined) emailRef.current?.focus();
    else if (fieldErrors.message !== undefined) messageRef.current?.focus();
  }

  function updateField(field: ContactDraftField, value: string) {
    // Read from the ref so quick consecutive input events never overwrite
    // each other with a stale render snapshot.
    const nextDraft: ContactDraft = { ...draftRef.current, [field]: value };
    draftRef.current = nextDraft;
    setDraft(nextDraft);

    setErrors((previous) => {
      if (previous[field] === undefined) return previous;
      const nextFieldErrors = validateContactFields(nextDraft);
      const updated: ContactFieldErrors = { ...previous };
      const message = nextFieldErrors[field];
      if (message === undefined) delete updated[field];
      else updated[field] = message;
      return updated;
    });

    setStatus((current) => (current === "sent" ? "idle" : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    const currentDraft = draftRef.current;
    const fieldErrors = validateContactFields(currentDraft);
    if (Object.keys(fieldErrors).length > 0) {
      setDraft(currentDraft);
      setErrors(fieldErrors);
      setStatus("idle");
      setRetryAfterSeconds(null);
      focusFirstError(fieldErrors);
      return;
    }

    submittingRef.current = true;
    setErrors({});
    setStatus("sending");
    setRetryAfterSeconds(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: currentDraft.name,
          email: currentDraft.email,
          message: currentDraft.message,
          website,
        }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (response.ok && isRecord(data) && data.ok === true) {
        draftRef.current = EMPTY_DRAFT;
        setDraft(EMPTY_DRAFT);
        setErrors({});
        setWebsite("");
        setStatus("sent");
        return;
      }

      if (response.status === 429) {
        setRetryAfterSeconds(readRetryAfter(response.headers.get("retry-after")));
        setStatus("rate_limited");
        return;
      }

      if (
        response.status === 400 &&
        isRecord(data) &&
        data.code === "invalid_body"
      ) {
        const mapped = mapServerFieldErrors(readStringList(data.fields));
        if (Object.keys(mapped).length > 0) {
          setDraft(currentDraft);
          setErrors(mapped);
          setStatus("idle");
          focusFirstError(mapped);
          return;
        }
      }

      setStatus("failed");
    } catch {
      setStatus("failed");
    } finally {
      submittingRef.current = false;
    }
  }

  const statusText =
    status === "sending"
      ? STATUS_MESSAGES.sending
      : status === "sent"
        ? STATUS_MESSAGES.sent
        : status === "failed"
          ? STATUS_MESSAGES.failed
          : status === "rate_limited"
            ? retryAfterSeconds === null
              ? "too many messages. try again later, or use [copy email] to email me directly."
              : `too many messages. try again in ${formatWait(retryAfterSeconds)}, or use [copy email] to email me directly.`
            : "";
  const statusTone =
    status === "failed" || status === "rate_limited"
      ? "error"
      : status === "sent"
        ? "success"
        : "neutral";

  return (
    <form noValidate onSubmit={handleSubmit} className="contact-form mt-5">
      <label htmlFor="contact-name" className="contact-label">
        name:
      </label>
      <div className="contact-control">
        <input
          ref={nameRef}
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={CONTACT_LIMITS.name.max}
          value={draft.name}
          onChange={(event) => updateField("name", event.target.value)}
          aria-invalid={errors.name !== undefined ? true : undefined}
          aria-describedby={errors.name !== undefined ? "contact-name-error" : undefined}
          className="contact-input"
        />
        {errors.name !== undefined && (
          <p id="contact-name-error" className="contact-error">
            {errors.name}
          </p>
        )}
      </div>

      <label htmlFor="contact-email" className="contact-label">
        email:
      </label>
      <div className="contact-control">
        <input
          ref={emailRef}
          id="contact-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={CONTACT_LIMITS.email.max}
          value={draft.email}
          onChange={(event) => updateField("email", event.target.value)}
          aria-invalid={errors.email !== undefined ? true : undefined}
          aria-describedby={errors.email !== undefined ? "contact-email-error" : undefined}
          className="contact-input"
        />
        {errors.email !== undefined && (
          <p id="contact-email-error" className="contact-error">
            {errors.email}
          </p>
        )}
      </div>

      <label htmlFor="contact-message" className="contact-label">
        message:
      </label>
      <div className="contact-control">
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={5}
          maxLength={CONTACT_LIMITS.message.max}
          value={draft.message}
          onChange={(event) => updateField("message", event.target.value)}
          aria-invalid={errors.message !== undefined ? true : undefined}
          aria-describedby={errors.message !== undefined ? "contact-message-error" : undefined}
          className="contact-input"
        />
        {errors.message !== undefined && (
          <p id="contact-message-error" className="contact-error">
            {errors.message}
          </p>
        )}
      </div>

      <div className="contact-actions">
        <button
          type="submit"
          disabled={status === "sending"}
          className="contact-button touch-target interactive-fill cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-muted hover:text-accent"
        >
          [send]
        </button>
        <CopyEmail email={email} />
      </div>

      <p
        id="contact-status"
        role="status"
        data-tone={statusTone}
        className="contact-status"
      >
        {statusText}
      </p>

      <div className="contact-trap" aria-hidden="true">
        <label htmlFor="contact-website">website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>
    </form>
  );
}
