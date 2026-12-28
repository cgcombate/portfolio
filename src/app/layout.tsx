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
      <body className="flex min-h-dvh flex-col">
        <Link href="/#work" tabIndex={0} className="skip-link">
          Skip to work
        </Link>
        <StatusBar handle={portfolio.hero.handle} />
        <div className="flex-1">{children}</div>
        <footer className="site-container pb-10 pt-16">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-4 text-[0.75rem] text-muted md:grid md:grid-cols-7 md:gap-5">
            {portfolio.contact.links.map((link, index) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`touch-target slot-link no-underline ${index === 0 ? "md:col-span-2" : "md:col-span-1"}`}
              >
                <span className="slot-text">
                  <span className="slot-primary">{link.label}</span>
                  <span className="slot-clone" aria-hidden="true">
                    {link.label}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </footer>
      </body>
    </html>
  );
}
