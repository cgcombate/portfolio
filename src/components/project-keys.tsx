"use client";

import { useEffect } from "react";

/**
 * Enhances the server-rendered project table with a roving tabindex and
 * arrow / j / k / Home / End keyboard movement. Without JavaScript the
 * server HTML has no tabindex attributes, so every project link stays tabbable.
 */
export function ProjectKeys() {
  useEffect(() => {
    const table = document.querySelector<HTMLTableElement>(
      "table.project-table",
    );
    if (!table) return;

    const links = Array.from(
      table.querySelectorAll<HTMLAnchorElement>("a.project-link"),
    );
    if (links.length === 0) return;

    function setTabStop(index: number) {
      const nextIndex = Math.max(0, Math.min(links.length - 1, index));
      links.forEach((link, linkIndex) => {
        link.tabIndex = linkIndex === nextIndex ? 0 : -1;
      });
      return nextIndex;
    }

    const initialIndex = links.findIndex(
      (link) => link.getAttribute("aria-current") === "page",
    );
    setTabStop(initialIndex >= 0 ? initialIndex : 0);

    function onFocusIn(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLAnchorElement)) return;
      const index = links.indexOf(target);
      if (index >= 0) setTabStop(index);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.isComposing || event.keyCode === 229) return;

      const target = event.target;
      if (!(target instanceof HTMLAnchorElement)) return;
      const current = links.indexOf(target);
      if (current < 0) return;

      let next: number;
      switch (event.key) {
        case "ArrowDown":
        case "j":
          next = Math.min(current + 1, links.length - 1);
          break;
        case "ArrowUp":
        case "k":
          next = Math.max(current - 1, 0);
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = links.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      const targetIndex = setTabStop(next);
      const nextLink = links[targetIndex];
      nextLink?.focus();
      nextLink?.closest("tr")?.scrollIntoView({ block: "nearest" });
    }

    table.addEventListener("focusin", onFocusIn);
    table.addEventListener("keydown", onKeyDown);
    return () => {
      table.removeEventListener("focusin", onFocusIn);
      table.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
