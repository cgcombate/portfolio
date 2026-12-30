"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { usePathname } from "next/navigation";

let lastPath: string | null = null;
let hasRenderedHome = false;
let initialDocumentPath: string | null | undefined;

function getInitialDocumentPath(): string | null {
  if (initialDocumentPath !== undefined) return initialDocumentPath;
  if (typeof window === "undefined") return null;
  try {
    const [entry] = performance.getEntriesByType("navigation");
    initialDocumentPath = entry
      ? new URL((entry as PerformanceNavigationTiming).name).pathname
      : null;
  } catch {
    initialDocumentPath = null;
  }
  return initialDocumentPath;
}

interface ProjectTableProps {
  rowCount: number;
  children: ReactNode;
}

/**
 * Project directory table. On client navigation back to `/`, rows reveal one
 * after another (opacity only, under 300 ms total; skipped under reduced motion).
 */
export function ProjectTable({ rowCount, children }: ProjectTableProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const initialPath = getInitialDocumentPath();
  const reveal =
    isHome &&
    ((lastPath !== null && lastPath !== "/") ||
      hasRenderedHome ||
      (initialPath !== null && initialPath !== "/"));
  const stagger = rowCount > 1 ? 160 / (rowCount - 1) : 0;

  useEffect(() => {
    lastPath = pathname;
    if (isHome) hasRenderedHome = true;
  }, [pathname, isHome]);

  const style = { "--row-stagger": `${stagger}ms` } as CSSProperties;

  return (
    <table
      aria-describedby="work-keyboard-hint"
      className="project-table w-full table-fixed border-collapse text-left"
      data-reveal={reveal ? "true" : undefined}
      style={style}
    >
      {children}
    </table>
  );
}
