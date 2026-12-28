"use client";

import { useState } from "react";

const SECTIONS = [
  { id: "bio", label: "Bio" },
  { id: "skills", label: "Skills" },
  { id: "principles", label: "Principles" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/** Left Contents sidebar for /about with solid white active item indicator. */
export function AboutContents() {
  const [activeId, setActiveId] = useState<SectionId>("bio");

  return (
    <aside aria-label="Contents">
      <p className="m-0 mb-3 text-[0.75rem] text-muted">Contents</p>
      <nav aria-label="About sections" className="flex flex-wrap gap-2 md:flex-col md:gap-1">
        {SECTIONS.map((section) => {
          const isActive = section.id === activeId;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActiveId(section.id)}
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
