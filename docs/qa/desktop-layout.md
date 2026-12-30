# Desktop Fixed 60/40 Layout & Portrait QA Evidence

- **Scope**: Desktop-only (`>= 1024px` wide AND `>= 600px` tall):
  - Fixed `100dvh` 60/40 shell, scroll regions, sticky table header, no lines under navbar or project table.
  - `/about` scroll container constrained to `calc(62ch + 24px)` beside Bio text (and Skills/Principles).
  - `/about#skills` and `/about#principles` hash navigation + scrollspy sync with `Contents`.
  - Lazy-loaded raw WebGL dot-particle 3D portrait on `/about` (`public/portrait/portrait.png` + `depth.png`); later widened to span from the About text column's right edge to the viewport right edge between header and footer (see `docs/qa/portrait-reveal.md`).
  - Mobile (`375x812`) skipped per owner override (mobile redesign pending).
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 9 `TODO(owner)` placeholders in `src/data/portfolio.ts`)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`93 passed` across Chromium, Firefox, WebKit)

## First-load JS (gzipped, budget 180 kB / 184,320 B)
- `/`: **177.33 kB** (`181,584 B`)
- `/about`: **179.33 kB** (`183,630 B`)
- `/work/cyberguard-sme`: **177.40 kB** (`181,662 B`)

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at `1920x1080` and `1366x768` (charcoal & paper):
  - `docs/qa/desktop-layout/mcp-home-dark-1920.png`
  - `docs/qa/desktop-layout/mcp-about-dark-1920.png`
  - `docs/qa/desktop-layout/mcp-about-dark-1366.png`
  - `docs/qa/desktop-layout/mcp-about-light-1366.png`
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests (only `127.0.0.1:3100`, including `/portrait/portrait.png` and `/portrait/depth.png`)
- [x] 3D portrait verified in both charcoal and paper themes
- [x] Mobile `375x812`: skipped per owner override (mobile redesign pending)
