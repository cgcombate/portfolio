"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  attachUiSounds,
  DESKTOP_SOUND_QUERY,
  isSoundEnabled,
  playUiClick,
  setSoundEnabled,
  subscribeSound,
} from "@/lib/ui-sounds";

function getServerSnapshot(): boolean {
  return true;
}

/** Desktop-only UI sound toggle; also attaches the delegated sound listeners. */
export function SoundToggle() {
  const enabled = useSyncExternalStore(
    subscribeSound,
    isSoundEnabled,
    getServerSnapshot,
  );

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

  function handleToggle() {
    const next = !enabled;
    setSoundEnabled(next);
    if (next) playUiClick();
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="desktop-sound-toggle touch-target interactive-fill cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-muted hover:text-accent"
    >
      [{enabled ? "sound on" : "sound off"}]
    </button>
  );
}
