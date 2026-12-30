"use client";

import { useEffect, useRef, useState } from "react";

interface ContactDialogProps {
  email: string;
  subject: string;
  mailto: string;
  onClose: () => void;
}

type CopyState = "idle" | "copied" | "manual";

function gmailComposeUrl(email: string, subject: string): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: email,
    su: subject,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

function outlookComposeUrl(email: string, subject: string): string {
  const params = new URLSearchParams({
    to: email,
    subject,
  });
  return `https://outlook.office.com/mail/deeplink/compose?${params.toString()}`;
}

/** Desktop contact confirmation dialog (native dialog). */
export function ContactDialog({
  email,
  subject,
  mailto,
  onClose,
}: ContactDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      try {
        dialog.showModal();
      } catch {
        // If showModal is unavailable, fall back to non-modal open.
        dialog.setAttribute("open", "");
      }
    }
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  function requestClose() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
      return;
    }
    onClose();
  }

  function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    requestClose();
  }

  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) requestClose();
  }

  async function handleCopy() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard_unavailable");
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setCopyState((current) => (current === "copied" ? "idle" : current));
      }, 2000);
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="contact-dialog-title"
      onCancel={handleCancel}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="contact-dialog m-auto w-[min(32rem,calc(100vw-2rem))] border border-rule bg-bg p-0 text-fg backdrop:bg-[rgba(0,0,0,0.45)]"
    >
      <div className="p-5">
        <h2
          id="contact-dialog-title"
          className="m-0 text-[0.9375rem] font-semibold text-fg"
        >
          Send me an email?
        </h2>
        <p className="mt-2 text-[0.8125rem] text-muted">
          <span className="select-all text-fg">{email}</span>
        </p>

        <div className="mt-5 flex flex-col items-start gap-2">
          <a
            href={mailto}
            className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
          >
            [default email app]
          </a>
          <a
            href={gmailComposeUrl(email, subject)}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
          >
            [gmail]
          </a>
          <a
            href={outlookComposeUrl(email, subject)}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
          >
            [outlook]
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="touch-target interactive-fill cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-muted hover:text-accent"
          >
            {copyState === "copied" ? "[copied]" : "[copy email]"}
          </button>
          <button
            type="button"
            onClick={requestClose}
            className="touch-target interactive-fill cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-muted hover:text-accent"
          >
            [cancel]
          </button>
        </div>

        {copyState === "manual" ? (
          <p className="mt-3 text-[0.75rem] text-muted">
            copy failed: <span className="select-all text-fg">{email}</span>
          </p>
        ) : null}
        <span role="status" className="sr-only">
          {copyState === "copied"
            ? "email address copied."
            : copyState === "manual"
              ? `copy failed. email address: ${email}`
              : ""}
        </span>
      </div>
    </dialog>
  );
}
