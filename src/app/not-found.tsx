import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="site-container py-10 text-[0.8125rem]">
      <h1 className="m-0 text-[0.9375rem] font-semibold text-fg">404</h1>
      <p className="mt-2 text-muted">Entry not found in this directory.</p>
      <p className="mt-4">
        <Link
          href="/"
          className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
        >
          [back to index]
        </Link>
      </p>
    </main>
  );
}
