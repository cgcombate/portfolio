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
│   ├── INTERACTION.md                Keyboard, drawer, focus, form behavior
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
│   │   ├── page.tsx                  Single page composing all sections
│   │   ├── globals.css               Tailwind import, tokens, base styles
│   │   ├── not-found.tsx             404 in the directory style
│   │   ├── error.tsx                 Recoverable error screen
│   │   ├── sitemap.ts                Sitemap including project pages
│   │   ├── icon.svg                  Favicon
│   │   ├── @drawer/default.tsx       Empty drawer slot
│   │   ├── @drawer/[...catchAll]/page.tsx  Clears the drawer on other routes
│   │   ├── @drawer/(.)work/[slug]/page.tsx  Case study as a slide-over
│   │   ├── work/[slug]/page.tsx      Case study as a full page (direct visit)
│   │   └── api/contact/route.ts      Validated, rate-limited message endpoint
│   ├── components/
│   │   ├── status-bar.tsx            Name, cursor, nav, theme toggle
│   │   ├── theme-toggle.tsx          Switches and saves the theme
│   │   ├── intro.tsx                 Who, what, availability
│   │   ├── project-index.tsx         Server-rendered project table
│   │   ├── project-keys.tsx          Arrow and j/k focus movement
│   │   ├── case-study.tsx            Shared case study body
│   │   ├── drawer.tsx                Dialog shell and transitions
│   │   ├── skills.tsx                Two-column stack and principles
│   │   ├── proficiency-bar.tsx       Block bar with text equivalent
│   │   ├── contact-form.tsx          Form states and submission
│   │   └── copy-email.tsx            Clipboard command with fallback
│   ├── data/
│   │   ├── portfolio.ts              All site content, parsed on import
│   │   └── schema.ts                 Zod schemas and inferred types
│   └── lib/
│       ├── contact-schema.ts         Form schema shared by client and server
│       ├── rate-limit.ts             Upstash limiter
│       ├── mail.ts                   Server-only mail delivery
│       ├── env.ts                    Validates server environment
│       ├── motion.ts                 Spring presets and reduced-motion helper
│       └── theme-script.ts           Pre-paint theme snippet
└── tests/
    ├── e2e/navigation.spec.ts        Status bar, anchors, theme
    ├── e2e/projects.spec.ts          Keyboard, drawer, deep links, history
    ├── e2e/contact.spec.ts           Form states and copy command
    ├── a11y/axe.spec.ts              Accessibility in both themes
    ├── a11y/motion.spec.ts           Reduced-motion behavior
    ├── security/api.spec.ts          Abuse cases against the endpoint
    ├── security/headers.spec.ts      Response headers and leaked secrets
    └── unit/schemas.spec.ts          Content and form schema edge cases
```

`next-env.d.ts` and build output are generated and not listed.
