# Portrait Interaction & Home Row Reveal QA Evidence

- **Scope**:
  - Refined `/about` dot portrait: pointer-radius scatter with random offsets easing back in ~0.5 s, slight turn outside the radius, bottom-edge fade, vertex-shader displacement, idle render stop, no scatter/turn under `prefers-reduced-motion: reduce`, theme-token colors with live theme updates, `webglcontextlost` `preventDefault()` and `webglcontextrestored` buffer rebuild.
  - Home project rows reveal with opacity-only stagger (110 ms each, 160 ms total stagger, 270 ms worst case, under 300 ms) after client-side navigation back to `/`; never on initial load; skipped under reduced motion.
  - Mobile (`375x812`) not part of this desktop task per owner override (mobile redesign pending).
- **Date**: 2026-12-30
- **Commit**: this commit (see `git log -1`)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS with warnings (9 `TODO(owner)` placeholders in `src/data/portfolio.ts`)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`114 passed` across Chromium, Firefox, WebKit)

## Covered by new tests
- `tests/e2e/portrait.spec.ts` (Chromium, Firefox, WebKit):
  - Pointer near the portrait increases draw calls and changes the rendered pixels; dots scatter and resume rendering.
  - After pointer leave, draw calls settle, pointer/rotation uniforms return to rest, the image matches the initial portrait, and the animation loop stops while idle.
  - Theme toggle updates `uColor` and `uBg` from the new theme tokens.
  - `WEBGL_lose_context` loss calls `preventDefault()`, restore rebuilds the pipeline and returns the same portrait, and the delayed fallback is cleared.
  - Reduced motion keeps uniform active/rotation at zero, leaves the image unchanged, and makes no new draw calls on pointer movement.
- `tests/e2e/project-reveal.spec.ts` (Chromium, Firefox, WebKit):
  - Initial `/` load has no `data-reveal`, no row animations, and full opacity.
  - Client navigation home from `/about` reveals rows with `project-row-reveal`, strictly increasing delays, opacity-only keyframes, and total duration under 300 ms.
  - Returning home from a case study with `Esc` reveals rows.
  - Reduced motion applies `animation: none` with no row animations.

## First-load JS (gzipped, budget 180 kB / 184,320 B; bytes / 1024)
- `/`: **178.09 kB** (`182,369 B`)
- `/about`: **179.74 kB** (`184,058 B`)
- `/work/cyberguard-sme`: **178.17 kB** (`182,445 B`)

## Playwright MCP gate
- [ ] Not run for this commit: Playwright MCP browser tools were unavailable in this session. Per `CLAUDE.md`, the milestone stays open until the MCP gate is run.
