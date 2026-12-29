"use client";

import { useEffect, useRef, useState } from "react";

interface CopyEmailProps {
  email: string;
}

type CopyState = "idle" | "copied" | "manual";

/**
 * Copies the contact email to the clipboard. Shows `[copied]` for 2 seconds;
 * if clipboard access fails, shows the address as selectable text instead.
 */
export function CopyEmail({ email }: CopyEmailProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== "function"
      ) {
        throw new Error("clipboard_unavailable");
      }
      await navigator.clipboard.writeText(email);
      setState("copied");
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setState((current) => (current === "copied" ? "idle" : current));
      }, 2000);
    } catch {
      setState("manual");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className="contact-button touch-target interactive-fill min-w-[12ch] cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-muted hover:text-accent"
      >
        {state === "copied" ? "[copied]" : "[copy email]"}
      </button>
      {state === "manual" && (
        <span className="contact-copy-address">
          copy failed: <span className="select-all text-fg">{email}</span>
        </span>
      )}
      <span id="copy-email-status" role="status" className="sr-only">
        {state === "copied"
          ? "email address copied."
          : state === "manual"
            ? `copy failed. email address: ${email}`
            : ""}
      </span>
    </>
  );
}
