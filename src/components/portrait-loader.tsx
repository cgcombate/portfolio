"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const PortraitCanvas = dynamic(
  () => import("./portrait-canvas").then((m) => m.PortraitCanvas),
  { ssr: false },
);

/** Lazy-loads the 3D dot-particle portrait only on desktop fixed layout (>= 1024x600). */
export function PortraitLoader() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 600px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!isDesktop) return null;
  return <PortraitCanvas />;
}
