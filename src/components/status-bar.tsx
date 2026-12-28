import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

interface StatusBarProps {
  handle: string;
}

const NAV_ITEMS = [
  { label: "work", href: "/#work" },
  { label: "skills", href: "/about#skills" },
  { label: "about", href: "/about" },
  { label: "contact", href: "/#contact" },
] as const;

/** Top sticky status bar aligned on a 7-column grid with directory handle, nav links, and theme toggle. */
export function StatusBar({ handle }: StatusBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-bg">
      <div className="site-container pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-rule pb-3 md:grid md:grid-cols-7 md:items-center md:gap-5">
          <div className="flex items-center text-[0.8125rem] leading-[1.4] md:col-span-2">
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
            <span className="terminal-cursor" aria-hidden="true">
              ▌
            </span>
          </div>

          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 md:contents"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="touch-target slot-link text-[0.75rem] text-muted no-underline md:col-span-1"
              >
                <span className="slot-text">
                  <span className="slot-primary">{item.label}</span>
                  <span className="slot-clone" aria-hidden="true">
                    {item.label}
                  </span>
                </span>
              </Link>
            ))}
            <div className="md:col-span-1 md:justify-self-end">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
