export const SOUND_STORAGE_KEY = "portfolio-sound";
export const DESKTOP_SOUND_QUERY =
  "(min-width: 1024px) and (min-height: 600px)";

const MASTER_GAIN = 0.25;
const HOVER_MS = 40;
const CLICK_MS = 80;
const HOVER_THROTTLE_MS = 50;

const SOUND_ITEM_SELECTOR = [
  "body > header a",
  "body > header button",
  "body > footer a",
  "body > footer button",
  'nav[aria-label="About sections"] a',
  "tr.project-row",
].join(",");

type Listener = () => void;

const listeners = new Set<Listener>();
let enabled = typeof window === "undefined" ? true : readEnabled();
let audio: AudioContext | null = null;
let master: GainNode | null = null;
let lastHoverAt = -Infinity;

function readEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function notify(): void {
  for (const listener of listeners) listener();
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function subscribeSound(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setSoundEnabled(next: boolean): void {
  if (enabled === next) return;
  enabled = next;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Storage may be blocked; the toggle still applies for this session.
  }
  notify();
}

function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audio) {
    const AudioCtor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audio = new AudioCtor();
      master = audio.createGain();
      master.gain.value = MASTER_GAIN;
      master.connect(audio.destination);
    } catch {
      audio = null;
      master = null;
      return null;
    }
  }
  if (audio.state === "suspended") {
    void audio.resume().catch(() => {});
  }
  return audio;
}

/** Soft 40 ms menu tick; used for pointer entry and keyboard focus/movement. */
function playHover(): void {
  if (!enabled || !audio || !master || audio.state === "closed") return;
  const now = performance.now();
  if (now - lastHoverAt < HOVER_THROTTLE_MS) return;
  lastHoverAt = now;

  const ctx = audio;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1320, t);
  osc.frequency.exponentialRampToValueAtTime(880, t + HOVER_MS / 1000);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + HOVER_MS / 1000);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + HOVER_MS / 1000);
}

/** Crisp 80 ms 8-bit square-wave button blip. */
export function playUiClick(): void {
  if (!enabled || !audio || !master || audio.state === "closed") return;

  const ctx = audio;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(880, t);
  osc.frequency.exponentialRampToValueAtTime(660, t + CLICK_MS / 1000);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.28, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + CLICK_MS / 1000);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + CLICK_MS / 1000);
}

function resolveItem(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  return target.closest(SOUND_ITEM_SELECTOR);
}

/** Attaches delegated UI sound listeners; returns a cleanup function. */
export function attachUiSounds(): () => void {
  let currentHover: Element | null = null;
  let keyboardMode = false;

  function onKeyDown() {
    keyboardMode = true;
    ensureAudio();
  }

  function onPointerDown() {
    keyboardMode = false;
  }

  function onClick(event: MouseEvent) {
    ensureAudio();
    if (!enabled || !resolveItem(event.target)) return;
    playUiClick();
  }

  function onPointerOver(event: PointerEvent) {
    const item = resolveItem(event.target);
    if (item === currentHover) return;
    currentHover = item;
    if (!item || event.pointerType === "touch") return;
    playHover();
  }

  function onPointerLeave() {
    currentHover = null;
  }

  function onFocusIn(event: FocusEvent) {
    if (!keyboardMode) return;
    if (resolveItem(event.target)) playHover();
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== SOUND_STORAGE_KEY) return;
    const next = readEnabled();
    if (next === enabled) return;
    enabled = next;
    notify();
  }

  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("pointerdown", onPointerDown, {
    capture: true,
    passive: true,
  });
  window.addEventListener("click", onClick, true);
  window.addEventListener("pointerover", onPointerOver, {
    capture: true,
    passive: true,
  });
  window.addEventListener("storage", onStorage);
  window.addEventListener("blur", onPointerLeave);
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("focusin", onFocusIn, true);

  return () => {
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("click", onClick, true);
    window.removeEventListener("pointerover", onPointerOver, true);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("blur", onPointerLeave);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("focusin", onFocusIn, true);
  };
}
