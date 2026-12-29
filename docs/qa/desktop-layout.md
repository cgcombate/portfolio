# Desktop Fixed 60/40 Layout QA Evidence

- **Scope**: Desktop-only fixed `100dvh` 60/40 layout (`>= 1024px` wide AND `>= 600px` tall), scroll regions, sticky table header, About `Contents` scroll fix, keyboard row `scrollIntoView`. Mobile (`375x812`) skipped per owner override (mobile redesign pending).
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 9 `TODO(owner)` placeholders in `src/data/portfolio.ts`)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`90 passed` across Chromium, Firefox, WebKit)

## First-load JS (gzipped, budget 180 kB / 184,320 B)
- `/`: **177.07 kB** (`181,315 B`)
- `/about`: **176.79 kB** (`181,028 B`)
- `/work/cyberguard-sme`: **177.14 kB** (`181,393 B`)

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at `1920x1080`, `1366x768`, `1024x768` (charcoal & paper):
  - `docs/qa/desktop-layout/desktop-home-dark-1920.png`
  - `docs/qa/desktop-layout/desktop-work-dark-1920.png`
  - `docs/qa/desktop-layout/desktop-work-dark-1024.png`
  - `docs/qa/desktop-layout/desktop-about-dark-1366.png`
  - `docs/qa/desktop-layout/desktop-about-light-1366.png`
- [x] Shorter screen fallback (`1280x500`): `body` `overflowY` is `"visible"` (normal page scroll), `scrollWidth <= innerWidth`
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests
- [x] Mobile `375x812`: skipped per owner override (mobile redesign pending)
