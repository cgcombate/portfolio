"use client";

import { useEffect, useState, type ComponentType } from "react";

/** Lazy-loads the 3D dot-particle portrait only on desktop fixed layout (>= 1024x600). */
export function PortraitLoader() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [Portrait, setPortrait] = useState<ComponentType | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 600px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isDesktop || Portrait) return;
    let cancelled = false;
    void import("./portrait-canvas").then((module) => {
      if (!cancelled) setPortrait(() => module.PortraitCanvas);
    });
    return () => {
      cancelled = true;
    };
  }, [isDesktop, Portrait]);

  return Portrait ? <Portrait /> : null;
}
