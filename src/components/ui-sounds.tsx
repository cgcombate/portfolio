"use client";

import { useEffect } from "react";
import { attachUiSounds, DESKTOP_SOUND_QUERY } from "@/lib/ui-sounds";

/** Attaches desktop-only UI sounds (no toggle; always on). */
export function UiSounds() {
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_SOUND_QUERY);
    let detach: (() => void) | null = null;

    const sync = () => {
      if (mq.matches && !detach) {
        detach = attachUiSounds();
      } else if (!mq.matches && detach) {
        detach();
        detach = null;
      }
    };

    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      detach?.();
    };
  }, []);

  return null;
}
