"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";

const SECTIONS = [
  { id: "bio", label: "Bio" },
  { id: "skills", label: "Skills" },
  { id: "principles", label: "Principles" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function isSectionId(value: string): value is SectionId {
  return value === "bio" || value === "skills" || value === "principles";
}

/** Left Contents sidebar for /about; syncs with URL hash and container scroll position. */
export function AboutContents() {
  const [activeId, setActiveId] = useState<SectionId>("bio");
  // Keep a clicked/hash-selected section highlighted while its scroll lands,
  // even when the scroll clamps at the container bottom.
  const scrollLock = useRef<{ top: number; reached: boolean } | null>(null);

  const scrollToSection = useCallback(
    (id: SectionId, behavior: ScrollBehavior) => {
      const container = document.getElementById("about-scroll");
      const target = document.getElementById(id);
      if (!container || !target) return false;

      const isScrollable = container.scrollHeight > container.clientHeight;
      if (!isScrollable) {
        scrollLock.current = null;
        target.scrollIntoView({ behavior, block: "start" });
        return true;
      }

      let top = 0;
      if (id !== "bio") {
        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        top = Math.max(
          0,
          container.scrollTop + (targetRect.top - containerRect.top),
        );
      }
      top = Math.min(
        top,
        Math.max(0, container.scrollHeight - container.clientHeight),
      );
      scrollLock.current = {
        top,
        reached: Math.abs(container.scrollTop - top) <= 4,
      };
      container.scrollTo({ top, behavior });
      return true;
    },
    [],
  );

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (isSectionId(hash) && document.getElementById(hash)) {
        setActiveId(hash);
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        scrollToSection(hash, reduced ? "auto" : "smooth");
        window.history.replaceState(null, "", `#${hash}`);
      }
    };

    const onDocClick = (event: globalThis.MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[href^="/about#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href")?.split("#")[1] ?? "";
      if (
        window.location.pathname === "/about" &&
        isSectionId(hash) &&
        document.getElementById(hash)
      ) {
        event.preventDefault();
        event.stopPropagation();
        setActiveId(hash);
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        scrollToSection(hash, reduced ? "auto" : "smooth");
        window.history.replaceState(null, "", `/about#${hash}`);
      }
    };

    // Wait a frame so layout/scrollHeight is settled on initial route entry.
    const raf = window.requestAnimationFrame(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    document.addEventListener("click", onDocClick, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
      document.removeEventListener("click", onDocClick, true);
    };
  }, [scrollToSection]);

  useEffect(() => {
    const container = document.getElementById("about-scroll");
    if (!container) return;

    let raf = 0;
    const updateActiveFromScroll = () => {
      raf = 0;
      if (container.scrollHeight <= container.clientHeight) return;

      const lock = scrollLock.current;
      if (lock) {
        if (Math.abs(container.scrollTop - lock.top) <= 4) {
          lock.reached = true;
          return;
        }
        if (!lock.reached) return;
        scrollLock.current = null;
      }

      if (container.scrollTop <= 8) {
        setActiveId("bio");
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const atBottom =
        container.scrollTop + container.clientHeight >=
        container.scrollHeight - 4;

      const present = SECTIONS.map((s) => ({
        id: s.id,
        el: document.getElementById(s.id),
      })).filter((x): x is { id: SectionId; el: HTMLElement } => x.el !== null);

      if (present.length === 0) return;
      if (atBottom) {
        setActiveId(present[present.length - 1]!.id);
        return;
      }

      let current: SectionId = present[0]!.id;
      for (const item of present) {
        const top = item.el.getBoundingClientRect().top - containerRect.top;
        if (top <= 48) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateActiveFromScroll);
    };
    // User-driven input releases any click/hash lock immediately.
    const unlock = () => {
      scrollLock.current = null;
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("wheel", unlock, { passive: true });
    container.addEventListener("touchstart", unlock, { passive: true });
    container.addEventListener("keydown", unlock);
    return () => {
      container.removeEventListener("scroll", onScroll);
      container.removeEventListener("wheel", unlock);
      container.removeEventListener("touchstart", unlock);
      container.removeEventListener("keydown", unlock);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  function handleSelect(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    setActiveId(id);
    const container = document.getElementById("about-scroll");
    const target = document.getElementById(id);
    if (!container || !target) return;

    if (container.scrollHeight <= container.clientHeight) return;

    event.preventDefault();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scrollToSection(id, reduced ? "auto" : "smooth");
    window.history.replaceState(null, "", `#${id}`);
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
