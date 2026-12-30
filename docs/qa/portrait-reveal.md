# Portrait Interaction & Home Row Reveal QA Evidence

- **Scope**:
  - Refined `/about` dot portrait: pointer-radius scatter with random offsets easing back in ~0.5 s, slight turn outside the radius, bottom-edge fade, vertex-shader displacement, idle render stop, no scatter/turn under `prefers-reduced-motion: reduce`, theme-token colors with live theme updates, `webglcontextlost` `preventDefault()` and `webglcontextrestored` buffer rebuild.
  - Portrait lightness: charcoal keeps brighter dots; paper uses dark ink dots, stronger and slightly larger in darker photo areas with at least ~35% strength on bright areas (face and shirt outline). Theme toggle updates the portrait immediately.
  - `/about` desktop layout: portrait fills from the right edge of the About text column to the viewport right edge, between header and footer; header/footer stay at 60% width, text column width and scrollbar/links are not covered, portrait is not stretched or cropped, and it resizes with the window.
  - Home project rows reveal with opacity-only stagger (110 ms each, 160 ms total stagger, 270 ms worst case, under 300 ms) after client-side navigation back to `/`; never on initial load; skipped under reduced motion.
  - Mobile (`375x812`) not part of this desktop task per owner override (mobile redesign pending).
- **Date**: 2026-12-30
- **Commit**: this commit (see `git log -1`)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS with warnings (3 `TODO(owner)` placeholders in `src/data/portfolio.ts`)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`123 passed` across Chromium, Firefox, WebKit)

## Covered by new tests
- `tests/e2e/portrait.spec.ts` (Chromium, Firefox, WebKit):
  - Pointer near the portrait increases draw calls and changes the rendered pixels; dots scatter and resume rendering.
  - After pointer leave, draw calls settle, pointer/rotation uniforms return to rest, the image matches the initial portrait, and the animation loop stops while idle.
  - Theme toggle updates `uColor` and `uBg` from the new theme tokens and redraws a visibly different portrait.
  - `WEBGL_lose_context` loss calls `preventDefault()`, restore rebuilds the pipeline and returns the same portrait, and the delayed fallback is cleared.
  - Reduced motion keeps uniform active/rotation at zero, leaves the image unchanged, and makes no new draw calls on pointer movement.
- `tests/e2e/desktop-layout.spec.ts` (Chromium, Firefox, WebKit):
  - At `1920x1080`, `1366x768`, and `1024x768`, the `/about` portrait starts at the text column's right edge, reaches the viewport right edge, fills main between header and footer, does not overlap links or the scrollbar, keeps header/footer at 60% width, preserves the text column width, and follows a live viewport resize.
- `tests/e2e/project-reveal.spec.ts` (Chromium, Firefox, WebKit):
  - Initial `/` load has no `data-reveal`, no row animations, and full opacity.
  - Client navigation home from `/about` reveals rows with `project-row-reveal`, strictly increasing delays, opacity-only keyframes, and total duration under 300 ms.
  - Returning home from a case study with `[close]` reveals rows (Playwright MCP also verified returning home with `Esc`).
  - Reduced motion applies `animation: none` with no row animations.

## First-load JS (gzipped, budget 180 kB / 184,320 B; bytes / 1024)
- `/`: **178.09 kB** (`182,369 B`)
- `/about`: **179.87 kB** (`184,188 B`)
- `/work/cyberguard-sme`: **178.17 kB** (`182,445 B`)

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at `1920x1080`, `1366x768`, `1024x768`, and `1280x500`, charcoal and paper, for `/`, `/work/cyberguard-sme`, and `/about`:
  - `docs/qa/portrait-reveal/gate/` (24 screenshots)
  - `docs/qa/portrait-reveal/mcp-home-dark-1920.png`
  - `docs/qa/portrait-reveal/mcp-home-light-1366.png`
  - `docs/qa/portrait-reveal/mcp-work-dark-1366.png`
  - `docs/qa/portrait-reveal/mcp-about-dark-1920.png`
  - `docs/qa/portrait-reveal/mcp-about-light-1920.png`
  - `docs/qa/portrait-reveal/mcp-about-portrait-move-1920.png`
  - `docs/qa/portrait-reveal/mcp-about-dark-1366.png`
  - `docs/qa/portrait-reveal/mcp-about-light-1366.png`
  - `docs/qa/portrait-reveal/mcp-about-light-1024.png`
  - `docs/qa/portrait-reveal/mcp-about-dark-1024.png`
- [x] No overflow at each width and theme: 24/24 route/viewport/theme combinations pass `document.documentElement.scrollWidth <= window.innerWidth`
- [x] Desktop fixed layout (`>= 1024x600`): body `overflow: hidden`; `/work/cyberguard-sme` left pane is 60.0% / right pane 40.0%
- [x] `/about` portrait geometry at `1920x1080`, `1366x768`, and `1024x768` in both themes: left gap to text column `0px`, right gap to viewport `0px`, top/bottom gap to main `0px`, header and footer `60.0%` wide, overflow `false`; canvas visible (`x=759.59 w=1160.41 h=934` at 1920, `x=759.59 w=606.41 h=622` at 1366, `x=582.39 w=441.61 h=622` at 1024)
- [x] Zero console errors or warnings and zero failed requests
- [x] No third-party requests (only `127.0.0.1:3100`)
- [x] `/about` portrait renders in both themes (`canvas` visible, no `<img>` fallback)
- [x] Pointer moved by Playwright over `/about`: portrait responds, then canvas remains visible after pointer moves away
- [x] Theme toggle updates portrait tokens (`--bg` `#0d0e10` -> `#f5f1e8`, `--fg` `#e4e5e9` -> `#1d1b16`)
- [x] Initial `/` load has no row reveal; client navigation back to `/` sets `data-reveal="true"` with row animations at 0 ms / 80 ms / 160 ms delays, 110 ms duration, 270 ms total
- [x] Returning home from `/work/[slug]` with `Esc` restores `/` and reveals rows
- [x] Mobile `375x812`: skipped per owner override (mobile redesign pending)
