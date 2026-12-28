# Design system

The idea: a well-kept file listing. The project table is the one memorable element.
Everything else stays quiet. This borrows directory-index restraint; it copies no site.

## Color tokens
Charcoal is the default. Warm paper is the light theme.

| Token | Charcoal | Paper | Use |
|---|---|---|---|
| `--bg` | `#0D0E10` | `#F5F1E8` | page, drawer |
| `--fg` | `#E4E5E9` | `#1D1B16` | text |
| `--muted` | `#9A9EA8` | `#59544A` | secondary text |
| `--accent` | `#93A8FF` | `#2541C4` | links, focus ring, cursor |
| `--select` | `#1B1D22` | `#EAE4D6` | active row |
| `--control` | `#6A6F7B` | `#7D766A` | input borders |
| `--danger` | `#FF9B8F` | `#A8261B` | errors |
| `--rule` | `#24262B` | `#DDD6C6` | decorative hairlines |

Text tokens pass 4.5:1 and `--control` passes 3:1 on both `--bg` and `--select`.

## Type
- JetBrains Mono everywhere, self-hosted through `next/font`, weights 400 and 600.
  IBM Plex Mono is the only approved substitute; do not load both.
- Ligatures off. Tabular numerals.
- Sizes 12, 13, 15, 18 px in rem (default body/table/nav 13 px, headings 15 px). Inputs 16 px to stop iOS zoom.
- Line height 1.65 for prose, 1.4 for rows. Prose max 62ch.
- Sentence case. No all-caps eyebrow labels. Table headers may be uppercase.

## Hairlines
- Exactly 1px, `solid var(--rule)`. They separate rows and sections, never box content.
- No double rules where two sections meet. No shadows. Square corners.

## Layout
- Index (`/`): Full-width left-aligned column (`100%`, 20px side padding, 32px from 768px; prose capped at `62ch`).
- Split-pane routes (`/work/[slug]` and `/about`): Full-width container (`100%`, 20px side padding, 32px from 768px) with persistent top status bar.
  - `/work/[slug]` (from 768px): two-column 50/50 split — left pane holds the intro and project table (active row filled solid `#ffffff` with dark ink), right pane holds the case study (`problem`, `solution`, `impact`, `stack`, links). Below 768px, stacks with a `[close]` link to `/`.
  - `/about` (from 768px): left `Contents` sidebar (`Bio`, `Skills`, `Principles`, active item filled solid `#ffffff` with dark ink) and right content column.
- From 768px, the status bar, project table, and footer share one column grid, so nav items and table columns start on the same left edges. Rows are compact on pointer devices (28px) and 44px on touch. Column headers use `--muted`.
- External links (GitHub, LinkedIn) sit in a quiet footer.

Spacing scale: 4, 8, 12, 16, 24, 40, 64, 96.

```text
~/name▌                      work  skills  about  contact   [light]
────────────────────────────────────────────────────────────────
Name. What I build, in two sentences.
status: available from <month>

INDEX  PROJECT                     STACK                  YEAR
────────────────────────────────────────────────────────────────
01     Project title               Next.js, Postgres      2026
────────────────────────────────────────────────────────────────
./stack                            ./principles
TypeScript   ████████░░ daily      1. ...

about: short paragraph

name:    ______
email:   ______
message: ______                    [send]   [copy email]
```

- Page order: intro, work, skills, about, contact.
- Below 640px: each project row stacks (title, then stack and year); skills become one column;
  nav wraps to a second line. No hamburger. Keep table semantics for screen readers.
- Targets are at least 44px tall on touch devices.
- Corners are square. No shadows; the drawer is separated by a hairline and a scrim.

## Cursor
Blinks three times on load, then stays solid. Static under reduced motion.
It is decorative (`aria-hidden`).

## Motion
| Event | Behavior |
|---|---|
| Drawer open | `transform: translateX(100%)` to `0`, spring, visually settled within 300ms |
| Drawer close | same path, 180ms ease-in |
| Scrim | opacity, 150ms |
| Row highlight | pseudo-element opacity, 80ms |
| Theme change | instant |

- Presets live in `lib/motion.ts`. Start at stiffness 420, damping 38, mass 0.8.
- Animate the `transform` string, not the `x`/`y` shorthands, so it can run on the compositor.
- No entrance animations on page load or scroll.
- Reduced motion: drawer and scrim appear and disappear instantly; no smooth scrolling.

## Anti-slop banlist
Any of these fails review:
- Green-on-black, CRT scanlines, glow, typewriter intros, fake boot logs or shell prompts to type into
- Hero banners, decorative illustrations, avatar blobs, particle or grid backgrounds
- Gradients, glassmorphism, soft shadows, pill badges, rounded card grids, UI kits
- Emoji as icons, arrows appended to links, "A · B · C" meta strings
- Scroll-triggered fade-ins, staggered entrances, parallax, custom cursors, scroll hijacking
- Buzzwords, invented metrics, testimonials, "years of experience" counters
