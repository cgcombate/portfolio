"use client";

export default function ErrorBoundary({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main id="main" tabIndex={-1} className="site-container py-10 text-[0.8125rem]">
      <h1 className="m-0 text-[0.9375rem] font-semibold text-fg">error</h1>
      <p className="mt-2 text-muted">
        Something went wrong while rendering this entry.
      </p>
      <p className="mt-4">
        <button
          type="button"
          onClick={() => retry()}
          className="touch-target interactive-fill cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-accent"
        >
          [retry]
        </button>
      </p>
    </main>
  );
}
