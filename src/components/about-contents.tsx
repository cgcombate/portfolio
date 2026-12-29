"use client";

import { useState, type MouseEvent } from "react";

const SECTIONS = [
  { id: "bio", label: "Bio" },
  { id: "skills", label: "Skills" },
  { id: "principles", label: "Principles" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/** Left Contents sidebar for /about; scrolls only the About container on desktop fixed layout. */
export function AboutContents() {
  const [activeId, setActiveId] = useState<SectionId>("bio");

  function handleSelect(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    setActiveId(id);
    const container = document.getElementById("about-scroll");
    const target = document.getElementById(id);
    if (!container || !target) return;

    const isScrollable = container.scrollHeight > container.clientHeight;
    if (!isScrollable) return;

    event.preventDefault();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";

    if (id === "bio") {
      container.scrollTo({ top: 0, behavior });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const top = Math.max(0, container.scrollTop + (targetRect.top - containerRect.top));
    container.scrollTo({ top, behavior });
  }

  return (
    <aside aria-label="Contents">
      <p className="m-0 mb-3 text-[0.75rem] text-muted">Contents</p>
      <nav
        aria-label="About sections"
        className="flex flex-wrap gap-2 md:flex-col md:gap-1"
      >
        {SECTIONS.map((section) => {
          const isActive = section.id === activeId;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={(event) => handleSelect(event, section.id)}
              data-active={isActive ? "true" : undefined}
              aria-current={isActive ? "location" : undefined}
              className="touch-target interactive-fill block w-full px-1 text-[0.8125rem] text-fg no-underline"
            >
              {section.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
