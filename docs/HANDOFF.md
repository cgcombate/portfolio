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

## Verification & first-load JS
- `npm run verify`: **PASS** (`lint`, `typecheck`, `check:content`, `build`, `test:e2e` — **90 passed** across Chromium, Firefox, WebKit).
- First-load JS (gzipped, budget `180 kB` / `184,320 B`):
  - `/`: **177.07 kB** (`181,315 B`)
  - `/about`: **176.79 kB** (`181,028 B`)
  - `/work/cyberguard-sme`: **177.14 kB** (`181,393 B`)
- Playwright MCP gate: **PASS** at `1920x1080`, `1366x768`, `1024x768`, and `1280x500` (charcoal & paper), zero console/network errors.

## Open / pending
- **Mobile redesign pending**: `375x812` mobile check was skipped per owner override; existing small-screen styles and tests were preserved.
- `npm run check:content` warns on 9 remaining `TODO(owner)` placeholders in `src/data/portfolio.ts` locally and exits `1` when `VERCEL_ENV=production`.
- **Next step**: Mobile redesign when requested by the owner, filling remaining `TODO(owner)` placeholders (`technicalSkills`, `softSkills`, project years, locked Shopify project), and final pre-release checks (`npm audit --omit=dev`, secret scan, Lighthouse, 200% zoom, screen reader pass).
