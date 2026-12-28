import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { StatusBar } from "@/components/status-bar";
import { portfolio } from "@/data/portfolio";
import { THEME_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: portfolio.hero.name,
  description: portfolio.hero.intro,
};

export default function RootLayout({
  children,
  panel,
}: Readonly<{
  children: React.ReactNode;
  panel?: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={jetbrainsMono.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Link href="/#work" tabIndex={0} className="skip-link">
          Skip to work
        </Link>
        <StatusBar handle={portfolio.hero.handle} />
        <div className="layout-shell flex-1">
          <div className="min-w-0">{children}</div>
          {panel}
        </div>
        <footer className="site-container pb-10 pt-16">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-4 text-[0.75rem] text-muted">
            {portfolio.contact.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="touch-target interactive-fill no-underline hover:text-accent"
              >
                {link.label}
              </a>
            ))}
          </div>
        </footer>
      </body>
    </html>
  );
}
