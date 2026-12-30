# Design system

The idea: a well-kept file listing. The project table is the one memorable element.
Everything else stays quiet. This borrows directory-index restraint; it copies no site.

## Color tokens
Charcoal is the default. Warm paper is the light theme. Every color is defined once in
`src/app/globals.css` as a token; components and CSS rules reference tokens, never raw hex.

| Token | Charcoal | Paper | Use |
|---|---|---|---|
| `--bg` | `#0D0E10` | `#F5F1E8` | page background |
| `--fg` | `#E4E5E9` | `#1D1B16` | text |
| `--muted` | `#9A9EA8` | `#59544A` | secondary text |
| `--accent` | `#93A8FF` | `#2541C4` | links, focus ring, cursor, hover clone |
| `--fill` | `#FFFFFF` | `#FFFFFF` | solid hover/active fill (row wipe, interactive fill, Contents active item) |
| `--fill-fg` | `#0D0E10` | `#1D1B16` | dark ink on `--fill` |
| `--control` | `#6A6F7B` | `#7D766A` | input borders |
| `--danger` | `#FF9B8F` | `#A8261B` | errors |
| `--rule` | `#24262B` | `#DDD6C6` | decorative hairlines |

Text tokens pass 4.5:1 on `--bg`; `--fill-fg` passes 4.5:1 on `--fill`; `--control`
passes 3:1 on `--bg`.

## Type
- JetBrains Mono everywhere, self-hosted through `next/font`, weights 400 and 600.
  IBM Plex Mono is the only approved substitute; do not load both.
- Ligatures off. Tabular numerals.
- Sizes 12, 13, 15, 18 px in rem:
  - 12 px (`0.75rem`): nav, footer, theme toggle, table column headers, case-study
    labels, `[close]`/`[send]`/`[copy email]`, availability status, year, errors/hints.
  - 13 px (`0.8125rem`): body, intro, project table rows, case-study body, `/about`
    bio/skills/Contents links, 404 copy.
  - 15 px (`0.9375rem`): page and case-study `h1` (intro name, project title, 404).
  - 18 px (`1.125rem`) remains an available token.
  - Inputs are 16 px to stop iOS zoom.
- Line height 1.65 for prose, 1.4 for rows, headings and nav.
- Prose max 62ch.
- Sentence case. No all-caps eyebrow labels. Table headers and case-study field labels
  may be uppercase.

## Hairlines
- On small screens: 1px `solid var(--rule)` hairlines separate rows and sections, never box content.
- On desktop (`>= 1024px` wide AND `>= 600px` tall): the line under the navbar and the lines in the project table (header and rows) are omitted; row hover and focus fills remain.
- No double rules where two sections meet. No shadows. Square corners.

## Layout
- Full-width containers: `100%` width, 20 px side padding, 32 px from 768 px; prose
  capped at `62ch`. The `StatusBar` is sticky at the top on every route.
- 7-column grid from 768 px:
  - `StatusBar`: `grid-cols-7` with `20px` gap — handle spans 2 columns, `work`,
    `skills`, `about`, `contact` each span 1, theme toggle spans 1 and is right-aligned.
  - Footer: `grid-cols-7` with `20px` gap — first link spans 2 columns, remaining links
    span 1 each.
  - Project table (`table-fixed`): `INDEX` 1/7, `PROJECT` 2/7, `STACK` 3/7, `YEAR` 1/7,
    so nav items and table columns start on the same left edges.
- Index (`/`): intro, work table, contact form. `skills` in the status bar links to
  `/about#skills`.
- Split-pane `/work/[slug]` (from 768 px): two-column 50/50 split. Left pane holds the
  intro and project table (active row filled with `--fill` and `--fill-fg` ink); right
  pane holds the case study (`problem`, `solution`, `impact`, `stack`, links) with a
  1px `--rule` divider. The `[close]` link sits inline with the year. Below 768 px the
  left pane is hidden and the case study stacks with `[close]` to `/`.
- `/about` (from 768 px): left `Contents` sidebar (`Bio`, `Skills`, `Principles`; active
  item filled with `--fill` and `--fill-fg` ink) and right content column. Below 768 px
  the sidebar wraps above the content.
- Touch targets are at least 44 px tall; compact on pointer devices.
- Below 640 px: each project row stacks (title, then stack and year), skills become one
  column, and nav wraps to a second line. No hamburger. Keep table semantics for screen
  readers.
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

/about
Bio ...
./stack                            ./principles
TypeScript   ████████░░ daily      1. ...

/ (contact)
name:    ______
email:   ______
message: ______                    [send]   [copy email]
```

- Corners are square. No shadows. Split-pane routes are separated by a hairline, not a
  drawer, scrim, or card.

## Cursor
Blinks three times on load, then stays solid. Static under reduced motion.
It is decorative (`aria-hidden`).

## Motion
All hover motion runs only in response to the visitor and animates only `transform` and
`opacity`.

| Event | Behavior |
|---|---|
| Nav/footer/handle/`[close]` hover or focus-visible | `.slot-link`: text slot-rolls upward 100%, clone enters from below, 280 ms `cubic-bezier(0.22, 1, 0.36, 1)`; clone uses `--accent` |
| Project row hover, focus-within, or active | `.project-link::before`: `--fill` wipes upward via `scaleY(0 -> 1)`, 280 ms same easing; row text uses `--fill-fg`; focus also gets the 2 px `--accent` outline |
| `[light]`/`[dark]`, Contents links, `live`/`repo`, `[back to index]` | `.interactive-fill::before`: `--fill` wipes left-to-right via `scaleX(0 -> 1)`, 320 ms same easing; text uses `--fill-fg` |
| Returning to `/` via client navigation | Project rows reveal one after another with opacity only: 110 ms linear each, 160 ms total stagger (`270 ms` maximum, under 300 ms). Never on initial page load; skipped under reduced motion. |
| Theme change | instant |

- No entrance animations on page load or scroll, except the approved home row reveal after client navigation back to `/` described above.
- Reduced motion (`prefers-reduced-motion: reduce`): no transitions or transforms, no
  slot clone, cursor does not blink, no smooth scrolling. Hover/active fills still appear
  instantly so state stays visible.

## Anti-slop banlist
Any of these fails review:
- Green-on-black, CRT scanlines, glow, typewriter intros, fake boot logs or shell prompts to type into
- Hero banners, decorative illustrations, avatar blobs, particle or grid backgrounds
  - **Approved exception**: On desktop `/about` (`>= 1024px` wide AND `>= 600px` tall), a portrait pane spans from the right edge of the About text column to the viewport right edge, between the header and footer, and renders a lazy-loaded raw WebGL dot-particle 3D portrait from `public/portrait/portrait.png` and `depth.png`, colored from the `--fg`/`--bg` theme tokens and updated when the theme changes. Dot lightness is theme-aware: charcoal keeps brighter dots; paper uses dark ink dots that are stronger and slightly larger in darker photo areas, with bright areas (face, shirt) keeping at least ~35% strength. Only dots within a small pointer radius scatter with random offsets and ease back in about 0.5 s; outside that radius the portrait only turns very slightly toward the pointer. Dots fade into the background along the bottom edge, and displacement runs in the vertex shader. Rendering stops when nothing is moving and pauses when hidden. Static under `prefers-reduced-motion: reduce` (no scatter or turn). Handles `webglcontextlost` with `preventDefault()` and rebuilds buffers on `webglcontextrestored`; still shows an `<img>` fallback if WebGL fails.
- Gradients, glassmorphism, soft shadows, pill badges, rounded card grids, UI kits
- Emoji as icons, arrows appended to links, "A · B · C" meta strings
- Scroll-triggered fade-ins, staggered entrances, parallax, custom cursors, scroll hijacking
  - **Approved exception**: Returning to `/` through client-side navigation fades project rows in sequentially (opacity only, under 300 ms total; never on initial load; skipped under `prefers-reduced-motion: reduce`).
- Buzzwords, invented metrics, testimonials, "years of experience" counters
