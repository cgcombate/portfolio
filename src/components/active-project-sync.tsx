"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Syncs data-active and aria-current="page" on project rows during intercepted
 * navigation, and prevents redundant navigation when double-clicking the active row.
 */
export function ActiveProjectSync() {
  const pathname = usePathname();

  useEffect(() => {
    const match = pathname.match(/^\/work\/([^/]+)$/);
    const activeSlug = match?.[1] ?? null;

    const rows = document.querySelectorAll<HTMLTableRowElement>(
      "tr.project-row[data-slug]",
    );
    for (const row of rows) {
      const slug = row.getAttribute("data-slug");
      const isActive = activeSlug !== null && slug === activeSlug;
      if (isActive) {
        row.setAttribute("data-active", "true");
      } else {
        row.removeAttribute("data-active");
      }
      const link = row.querySelector<HTMLAnchorElement>("a.project-link");
      if (link) {
        if (isActive) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    }
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>("a.project-link");
      if (!link) return;
      const href = link.getAttribute("href");
      if (href && href === window.location.pathname) {
        event.preventDefault();
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
