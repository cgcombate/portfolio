"use client";

import { useRef, useState, type ComponentType, type MouseEvent } from "react";

interface ContactDialogProps {
  email: string;
  subject: string;
  mailto: string;
  onClose: () => void;
}

interface ContactLinkProps {
  email: string;
}

const DESKTOP_QUERY = "(min-width: 1024px) and (min-height: 600px)";

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

/** Navbar contact link: real mailto href, desktop confirmation dialog on normal click. */
export function ContactLink({ email }: ContactLinkProps) {
  const [open, setOpen] = useState(false);
  const [Dialog, setDialog] = useState<{
    Comp: ComponentType<ContactDialogProps>;
  } | null>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const subject = "Portfolio inquiry";
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  async function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (isModifiedClick(event)) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia(DESKTOP_QUERY).matches) return;
    event.preventDefault();
    if (!Dialog) {
      const mod = await import("./contact-dialog");
      setDialog({ Comp: mod.ContactDialog });
    }
    setOpen(true);
  }

  return (
    <>
      <a
        ref={triggerRef}
        href={mailto}
        onClick={handleClick}
        className="touch-target slot-link text-[0.75rem] text-muted no-underline"
      >
        <span className="slot-text">
          <span className="slot-primary">contact</span>
          <span className="slot-clone" aria-hidden="true">
            contact
          </span>
        </span>
      </a>
      {open && Dialog ? (
        <Dialog.Comp
          email={email}
          subject={subject}
          mailto={mailto}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}
