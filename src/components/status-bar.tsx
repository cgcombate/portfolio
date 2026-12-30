import Link from "next/link";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

interface StatusBarProps {
  handle: string;
  email: string;
}

const NAV_ITEMS = [
  { label: "work", href: "/#work" },
  { label: "skills", href: "/about#skills" },
  { label: "about", href: "/about" },
] as const;

/** Top sticky status bar with directory handle, nav links, mail contact, and theme toggle. */
export function StatusBar({ handle, email }: StatusBarProps) {
  const mailto = `mailto:${email}?subject=${encodeURIComponent("Portfolio inquiry")}`;
  return (
    <header className="sticky top-0 z-30 bg-bg">
      <div className="site-container pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-rule pb-2">
          <div className="flex items-center text-[0.8125rem] leading-[1.4]">
            <Link
              href="/"
              className="touch-target slot-link text-fg no-underline"
            >
              <span className="slot-text">
                <span className="slot-primary">~/{handle}</span>
                <span className="slot-clone" aria-hidden="true">
                  ~/{handle}
                </span>
              </span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center gap-x-3 gap-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="touch-target slot-link text-[0.75rem] text-muted no-underline"
              >
                <span className="slot-text">
                  <span className="slot-primary">{item.label}</span>
                  <span className="slot-clone" aria-hidden="true">
                    {item.label}
                  </span>
                </span>
              </Link>
            ))}
            <a
              href={mailto}
              className="touch-target slot-link text-[0.75rem] text-muted no-underline"
            >
              <span className="slot-text">
                <span className="slot-primary">contact</span>
                <span className="slot-clone" aria-hidden="true">
                  contact
                </span>
              </span>
            </a>
            <div className="ml-1 flex items-center gap-3">
              <ThemeToggle />
              <SoundToggle />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
