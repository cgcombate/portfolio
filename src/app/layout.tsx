import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { StatusBar } from "@/components/status-bar";
import { CopyEmail } from "@/components/copy-email";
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
}: Readonly<{
  children: React.ReactNode;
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
      <body className="desktop-shell flex min-h-dvh flex-col">
        <a href="#main" tabIndex={0} className="skip-link">
          Skip to main content
        </a>
        <StatusBar handle={portfolio.hero.handle} email={portfolio.contact.email} />
        <div className="desktop-main min-h-0 flex-1">{children}</div>
        <footer className="site-container desktop-footer pb-6 pt-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-3 text-[0.75rem] text-muted">
            {portfolio.contact.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="touch-target slot-link no-underline"
              >
                <span className="slot-text">
                  <span className="slot-primary">{link.label}</span>
                  <span className="slot-clone" aria-hidden="true">
                    {link.label}
                  </span>
                </span>
              </a>
            ))}
            <CopyEmail email={portfolio.contact.email} />
          </div>
        </footer>
      </body>
    </html>
  );
}