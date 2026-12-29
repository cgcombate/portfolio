# Proposed file tree

```text
.
├── CLAUDE.md                         Master contract and build rules
├── README.md                         Setup, commands, deploy steps
├── .mcp.json                         Registers the Playwright MCP server
├── .claude/skills/design-taste/
│   └── SKILL.md                      Design review checklist for UI work
├── .env.example                      Names of required environment variables
├── .gitignore                        Keeps secrets and build output out of git
├── .nvmrc                            Pins the Node major version
├── package.json                      Scripts and exact dependency versions
├── package-lock.json                 Locked dependency graph
├── tsconfig.json                     Strict TypeScript settings
├── next.config.ts                    Security headers and Next settings
├── postcss.config.mjs                Tailwind v4 PostCSS plugin
├── eslint.config.mjs                 Lint rules, including accessibility
├── playwright.config.ts              Browsers, viewports, test server
├── docs/
│   ├── STRUCTURE.md                  This tree
│   ├── DESIGN_SYSTEM.md              Tokens, type, layout, motion, banlist
│   ├── INTERACTION.md                Keyboard, split-pane, focus, form behavior
│   ├── CONTENT_SCHEMA.md             Zod schemas and writing rules
│   ├── SECURITY.md                   Contact API contract and hardening
│   ├── QA_SECURITY_PLAYWRIGHT.md     MCP gate, abuse tests, evidence format
│   ├── TASKS.md                      Ordered build plan with acceptance checks
│   ├── HANDOFF.md                    State for the next agent (written by the first)
│   └── qa/.gitkeep                   Holds verification evidence per task
├── public/
│   └── robots.txt                    Crawler rules
├── scripts/
│   └── check-content.ts              Validates content; blocks TODOs on release
├── src/
│   ├── app/
│   │   ├── layout.tsx                Root shell, fonts, theme script, metadata
│   │   ├── page.tsx                  Index: intro, work table, contact section
│   │   ├── globals.css               Tailwind import, tokens, base styles, hover motion
│   │   ├── not-found.tsx             404 in the directory style
│   │   ├── error.tsx                 Recoverable error screen
│   │   ├── sitemap.ts                Sitemap including project pages
│   │   ├── icon.svg                  Favicon
│   │   ├── about/page.tsx            Dedicated about page with Contents sidebar
│   │   ├── work/[slug]/page.tsx      Case study split-pane (table + details)
│   │   └── api/contact/route.ts      Validated, rate-limited message endpoint
│   ├── components/
│   │   ├── status-bar.tsx            Name, cursor, nav, theme toggle (7-column grid)
│   │   ├── theme-toggle.tsx          Switches and saves the theme
│   │   ├── intro.tsx                 Who, what, availability
│   │   ├── project-index.tsx         Server-rendered project table
│   │   ├── project-keys.tsx          Arrow and j/k roving focus movement
│   │   ├── active-project-sync.tsx   Keeps active row state and repeat-click guard
│   │   ├── case-study.tsx            Shared case study body
│   │   ├── escape-to-home.tsx        Esc returns from /work/[slug] to /
│   │   ├── about-contents.tsx        /about Contents sidebar active state
│   │   ├── skills.tsx                Two-column stack and principles
│   │   ├── proficiency-bar.tsx       Block bar with text equivalent
│   │   ├── contact-form.tsx          Form states and submission
│   │   └── copy-email.tsx            Clipboard command with fallback
│   ├── data/
│   │   ├── portfolio.ts              All site content, parsed on import
│   │   └── schema.ts                 Zod schemas and inferred types
│   └── lib/
│       ├── contact-schema.ts         Form schema shared by client and server
│       ├── rate-limit.ts             Upstash limiter (memory mock in tests/dev)
│       ├── mail.ts                   Server-only mail delivery (mock in tests/dev)
│       ├── env.ts                    Validates server environment
│       └── theme-script.ts           Pre-paint theme snippet
└── tests/
    ├── e2e/navigation.spec.ts        Status bar, anchors, theme
    ├── e2e/projects.spec.ts          Keyboard, split-pane, selected states, 404
    ├── e2e/about.spec.ts             /about Contents sidebar, skills, reflow
    ├── e2e/contact.spec.ts           Form states and copy command
    ├── a11y/axe.spec.ts              Accessibility in both themes
    ├── a11y/motion.spec.ts           Reduced-motion behavior
    ├── security/api.spec.ts          Abuse cases against the endpoint
    ├── security/headers.spec.ts      Response headers and leaked secrets
    └── unit/schemas.spec.ts          Content and form schema edge cases
```

`next-env.d.ts` and build output are generated and not listed.
