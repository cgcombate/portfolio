# CLAUDE.md: Master Contract

A minimal, terminal-style personal portfolio laid out like a directory index.
This file wins over every other document. If two specs conflict, stop and ask.

## Reading order
1. This file
2. `docs/TASKS.md`: the current task only
3. UI work: `docs/DESIGN_SYSTEM.md`, `docs/INTERACTION.md`, `.claude/skills/design-taste/SKILL.md`
4. Content work: `docs/CONTENT_SCHEMA.md`
5. Contact or headers: `docs/SECURITY.md`
6. Before marking anything done: `docs/QA_SECURITY_PLAYWRIGHT.md`

## Verification gate (mandatory)
A milestone is done only when `npm run verify` passes, the Playwright MCP gate passes, and
the evidence is in `docs/qa/`. If MCP is unavailable, the milestone stays open: say so.

## Approval
Do not scaffold or write application code until the owner approves these docs.
Stop after each task for review, unless the owner names a range of tasks.

## Stack
- Node 24 LTS, npm, committed lockfile, exact versions (no `^` or `~`).
- Next.js 16 (App Router), React 19, TypeScript 6.x with `strict: true`.
  Do not move to TypeScript 7 until Next.js and the lint tooling are verified against it.
- Tailwind CSS 4.3 (CSS-first `@theme`, no `tailwind.config.*`) plus CSS custom properties.
- `motion` 15 (import from `motion/react`), `zod` 4.
- `@upstash/ratelimit` and `@upstash/redis` for rate limiting, `resend` for mail, deploy on Vercel.
- Tests: `@playwright/test`, `@axe-core/playwright`. Playwright MCP for visual inspection.
- Check current official docs before using an API from a major version. Do not code from memory.

Any other runtime dependency needs the owner's approval, with its reason and size.

## Hard rules
1. Server Components by default. `"use client"` only on the smallest interactive leaf.
2. No `any`, `@ts-ignore`, or unchecked `as` on external data. Parse unknown input with zod.
3. Also enable `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
4. All copy and data live in `src/data/portfolio.ts`. Components contain no personal content.
5. Never invent projects, metrics, employers, links, or skill levels. Use `TODO(owner)`.
6. Colors, spacing, type, and motion values come from tokens. No raw values in components.
7. Animate only `transform` and `opacity`. No `layout` or `layoutId` props, no animated blur.
8. Every action works by keyboard, mouse, and touch.
9. `prefers-reduced-motion: reduce` removes all movement and blinking.
10. Secrets are server-only and never prefixed `NEXT_PUBLIC_`.
11. No analytics, trackers, third-party scripts, or remote fonts at runtime.

## Banned
The anti-slop banlist in `docs/DESIGN_SYSTEM.md` is binding.

## Budgets (production build, mobile profile)
- LCP under 2.0 s, CLS under 0.05, INP under 200 ms.
- First-load JS under 180 kB gzipped on `/`. Report the baseline after scaffolding;
  if the framework alone makes this unrealistic, ask before changing the number.
- Zero serious or critical axe violations in both themes.

## Commands (define in package.json)
`dev`, `build`, `start`, `lint` (ESLint CLI), `typecheck`, `test:e2e`, `check:content`, `verify`
(`verify` = lint, typecheck, check:content, build, test:e2e)

## Workflow
- One task from `docs/TASKS.md` at a time. State a short plan before editing.
- Never skip or weaken a test to make it pass. Report what ran and what failed.
- Small commits, conventional messages. Do not deploy without the owner's approval.
