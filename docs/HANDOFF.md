# Handoff

## Current repo / state
- Repo: `D:\dev\terminal-portfolio\portfolio` (git repo, branch `master`).
- Local `.env` exists and is gitignored — **never commit it**.
- **Do not push or deploy** unless the owner explicitly confirms.

## Completed in this session
1. **Contact spec change (`ee7997b`)**:
   - Navbar `contact` is `mailto:${portfolio.contact.email}?subject=Portfolio%20inquiry`; footer keeps `[copy email]`.
   - Removed `/api/contact`, `/api/mock/state`, rate limiting/mail/mock code, contact form component, and unused deps (`@upstash/ratelimit`, `@upstash/redis`, `resend`, `motion`).
2. **Owner content & schema (`03f17e6`)**:
   - Preserved user edits in `src/data/portfolio.ts` and `src/app/about/page.tsx`; `hero.about` schema max is `3000` chars (`src/data/schema.ts`, `docs/CONTENT_SCHEMA.md`).
   - Updated `tests/a11y/motion.spec.ts` so `.terminal-cursor` is optional (cursor was removed per user request).
3. **Desktop fixed 60/40 layout (this commit)**:
   - Applies only at `@media (min-width: 1024px) and (min-height: 600px)` (`src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/work/[slug]/page.tsx`, `src/app/about/page.tsx`).
   - App shell is `100dvh` (`overflow: hidden` on `body`); left 60% holds header, main content, and footer; right 40% is reserved for `/work/[slug]` case study and stays empty otherwise.
   - Left column does not move or resize when opening/closing a project (`.desktop-pane-split` overrides padding/gap to `0` so `3fr` / `2fr` matches `/` within `< 2px`).
   - Scrollable regions (`desktop-scroll-rows` with sticky `thead`, `desktop-scroll-content` on `/about`, `desktop-work-right` on `/work/[slug]`) are keyboard-focusable (`tabIndex={0}`, `role="region"`) with `:focus-visible` outline (`eslint.config.mjs` allows `tabIndex` on `role="region"`).
   - Fixed `src/components/about-contents.tsx`: scrolls only `#about-scroll` (not `window`) to the target section; `Bio` always scrolls to `scrollTop = 0`, even on repeated clicks.
   - Updated `src/components/project-keys.tsx` to call `scrollIntoView({ block: "nearest" })` on keyboard movement.
   - Updated `docs/INTERACTION.md`, `docs/QA_SECURITY_PLAYWRIGHT.md`, `tests/e2e/desktop-layout.spec.ts`, and `docs/qa/desktop-layout.md`.

4. **Desktop `/about` polish, hairline removal, & 3D dot-particle portrait (this commit)**:
   - Constrained `#about-scroll` to `min(100%, calc(62ch + 24px))` with `padding-right: 24px` so the scrollbar sits beside the Bio text, and stacked `Skills` (`./stack` and `./principles`) within the same `62ch` width (`src/app/globals.css`, `src/components/skills.tsx`).
   - Updated `src/components/about-contents.tsx` for `/about#skills` and `/about#principles` hash navigation (including from the navbar) and scrollspy tracking on manual scroll.
   - Removed the hairline under the navbar and in the project table (header and rows) on desktop (`>= 1024x600`) while keeping row hover and focus fills (`src/app/globals.css`, `docs/DESIGN_SYSTEM.md`).
   - Added lazy-loaded raw WebGL dot-particle 3D portrait (`src/components/portrait-loader.tsx`, `src/components/portrait-canvas.tsx`) in the right 40% of `/about` from `public/portrait/portrait.png` and `depth.png` (theme-colored dots, demand-driven rAF, static under `prefers-reduced-motion`, paused when hidden, `<img>` fallback if WebGL fails). Documented as an approved exception in `docs/DESIGN_SYSTEM.md`.

5. **Portrait refinement & home row reveal (this commit)**:
   - Re-enabled the `/about` portrait (`src/app/about/page.tsx`).
   - Reworked `src/components/portrait-canvas.tsx`: per-dot random offsets and edge fade attributes; vertex-shader scatter limited to dots within a small pointer radius (ease-back tau 0.12 s, ~98.5% settled in 0.5 s); slight turn toward the pointer outside the radius; bottom-edge fade to `--bg`; theme-aware dot lightness (brighter in charcoal; dark ink on paper, stronger and slightly larger in darker photo areas with a ~35% floor in bright areas); demand-driven rAF that stops when idle and pauses when hidden; no scatter/turn under `prefers-reduced-motion: reduce`; theme colors read from `--fg`/`--bg` and re-read via `data-theme` observer and theme event; `webglcontextlost` calls `preventDefault()` with a 1.5 s fallback timer, and `webglcontextrestored` rebuilds shaders/buffers and redraws.
   - Added `src/components/project-table.tsx` and wired it through `src/components/project-index.tsx`: after client-side navigation back to `/`, project rows fade in one after another (opacity only, 110 ms each, 160 ms total stagger = 270 ms worst case, under 300 ms). Initial `/` loads never reveal, and reduced motion disables the animation.
   - Updated `tests/e2e/project-reveal.spec.ts`, `tests/e2e/portrait.spec.ts`, `docs/DESIGN_SYSTEM.md`, `docs/INTERACTION.md`, and `docs/qa/portrait-reveal.md`.

6. **Portrait paper-theme ink & wider `/about` desktop layout (this commit)**:
   - `src/components/portrait-canvas.tsx`: paper theme uses dark ink dots with strength from inverted photo luma (`0.35` floor on bright areas, stronger on dark areas) and slightly larger dots for darker areas; charcoal branch and point sizes stay unchanged; `uBg` is shared with the vertex shader (matching `mediump` precision) so theme toggles redraw immediately.
   - `src/app/about/page.tsx`, `src/app/globals.css`: on desktop `/about`, the portrait wrapper is absolutely placed from the About text column's right edge (`min(60% - 32px, 276px + 62ch)`) to the viewport right edge, top-to-bottom inside the main area between header and footer; header/footer stay 60% wide and the text column width is unchanged. CSS-only so `/about` JS stays under budget.
   - `src/components/about-contents.tsx`: added a scroll lock for clicked/hash-selected sections so `Skills` stays highlighted when the scroll clamps at the bottom with real skills/principles content, while manual scrolling still selects `Principles` at the bottom.
   - Added `/about` portrait geometry/resize coverage in `tests/e2e/desktop-layout.spec.ts`, and `tests/e2e/portrait.spec.ts` now confirms the theme toggle visibly redraws the canvas.
   - Raised the `hero.about` schema limit from 3000 to 6000 characters (`src/data/schema.ts`, `docs/CONTENT_SCHEMA.md`) because the owner's expanded Bio in `src/data/portfolio.ts` exceeded 3000; user content was left untouched.

## Verification & first-load JS
- `npm run verify`: **PASS** (`lint`, `typecheck`, `check:content`, `build`, `test:e2e` — **123 passed** across Chromium, Firefox, WebKit).
- First-load JS (gzipped, budget `180 kB` / `184,320 B`; measured as bytes / 1024):
  - `/`: **178.09 kB** (`182,369 B`)
  - `/about`: **179.87 kB** (`184,188 B`)
  - `/work/cyberguard-sme`: **178.17 kB** (`182,445 B`)
- Playwright MCP gate: **PASS** at `1920x1080`, `1366x768`, `1024x768`, and `1280x500`, charcoal and paper, for `/`, `/work/cyberguard-sme`, and `/about` (24 screenshots in `docs/qa/portrait-reveal/gate/`), zero console/network errors, zero third-party or failed requests, no overflow. MCP also verified portrait interaction on `/about`, theme-token updates, initial-load no-reveal, client navigation row delays (0 / 80 / 160 ms, 270 ms max), and `Esc` returning home from a case study.

## Open / pending
- **Mobile redesign pending**: `375x812` mobile check was skipped per owner override; existing small-screen styles and tests were preserved.
- `npm run check:content` warns on 3 remaining `TODO(owner)` placeholders in `src/data/portfolio.ts` locally and exits `1` when `VERCEL_ENV=production`. The owner's uncommitted Bio/skills content edits were preserved, not committed.
- **Next step**: Mobile redesign when requested by the owner, filling remaining `TODO(owner)` placeholders (project years, locked Shopify project), and final pre-release checks (`npm audit --omit=dev`, secret scan, Lighthouse, 200% zoom, screen reader pass).
