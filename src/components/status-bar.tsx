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

/** Top status bar with directory handle, blinking cursor, anchor navigation, and theme toggle. */
export function StatusBar({ handle }: StatusBarProps) {
  return (
    <header className="site-container pt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-rule pb-3">
        <div className="flex items-center text-[0.8125rem] leading-[1.4]">
          <Link
            href="/"
            className="touch-target interactive-fill text-fg no-underline hover:text-accent"
          >
            ~/{handle}
          </Link>
          <span className="terminal-cursor" aria-hidden="true">
            ▌
          </span>
        </div>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="touch-target interactive-fill text-[0.75rem] text-muted no-underline hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
