# Handoff

## Current repo / state
- Repo: `D:\dev\terminal-portfolio\portfolio` (git repo, branch `master`).
- Local `.env` exists and is gitignored — **never commit it**.
- **Do not push or deploy** unless the owner explicitly confirms.
- Uncommitted user-owned content edits remain in `src/data/portfolio.ts` — **preserve and never stage/commit**.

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
   - Scrollable regions are keyboard-focusable (`tabIndex={0}`, `role="region"`).
4. **Desktop `/about` polish, hairline removal, & 3D dot-particle portrait**:
   - Lazy-loaded raw WebGL dot-particle portrait on `/about` desktop only; theme-aware ink; demand-driven rAF.
5. **Portrait refinement & home row reveal**:
   - Pointer-radius scatter, theme redraw on toggle, row reveal on client navigation back to `/`.
6. **Portrait paper-theme ink & wider `/about` desktop layout (`8c53a4f`)**:
   - Paper theme dark ink dots, wider `/about` portrait pane, About scrollspy lock, schema limit `3000 -> 6000`.
7. **Desktop UI sounds**:
   - Web Audio API only (no files/deps): hover/focus/j-k/arrow movement = ~40ms triangle tick (`1320->880Hz`), click = ~80ms square blip (`880->660Hz`), low master gain (`0.25`).
   - Always on (no toggle, no saved setting), active only on desktop (`>=1024px` and `>=600px`); inactive on mobile/short viewports.
   - Plays only on navbar/footer/Contents/project rows (`body > header a|button`, `body > footer a|button`, `nav[aria-label="About sections"] a`, `tr.project-row`), never body text/case-study body.
   - Hover plays once per item entry, throttled to 50ms; keyboard focus/movement ticks too. AudioContext created/resumed only on first click/key press; silent before unlock. No navigation delay.
   - `src/components/ui-sounds.tsx` mounts desktop-only listener attachment; `src/lib/ui-sounds.ts` owns synthesis.
   - `src/components/portrait-loader.tsx` switched from `next/dynamic` to native lazy `import()` to keep first-load JS under budget.

## Verification & first-load JS
- First-load JS (gzipped, budget `180 kB` / `184,320 B`; measured by `node C:\Users\caitl\AppData\Local\Temp\opencode\measure-js.mjs D:\dev\terminal-portfolio\portfolio`):
  - `/`: **178.83 KiB** (`183,122 B`)
  - `/about`: **179.19 KiB** (`183,490 B`)
  - `/work/cyberguard-sme`: **178.90 KiB** (`183,198 B`)
- Full `npm run verify` + final counts recorded after commit-time run (see final report).

8. **Desktop contact confirmation dialog (this task, local commit pending)**:
   - Navbar has `work`, `about`, and `contact` only. `contact` remains a real `mailto:` link (works without JS). On desktop (`>=1024px` and `>=600px`), normal click lazy-loads a native `<dialog>` (`showModal()`): "Send me an email?", address, `[default email app]` (mailto), `[gmail]` (`https://mail.google.com/mail/?view=cm&fs=1&to=...&su=...`), `[outlook]` (`https://outlook.office.com/mail/deeplink/compose?to=...&subject=...`), `[copy email]`, `[cancel]`. Esc/cancel/backdrop close and return focus to contact. Ctrl/Meta/middle click keeps native behavior.
   - Dialog code is lazy-imported on first desktop click (`src/components/contact-link.tsx` + `src/components/contact-dialog.tsx`).

## Open / pending
- **Mobile redesign pending**: `375x812` mobile check skipped per owner override.
- `npm run check:content` warns on remaining `TODO(owner)` placeholders in `src/data/portfolio.ts` locally and exits `1` when `VERCEL_ENV=production`. User content edits in `src/data/portfolio.ts` were preserved, not committed.
- **Next step**: Mobile redesign when requested, fill remaining TODO placeholders, final pre-release checks (`npm audit --omit=dev`, secret scan, Lighthouse, 200% zoom, screen reader pass).
