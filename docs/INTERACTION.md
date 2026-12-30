# Interaction

## Keyboard
| Key | Where | Action |
|---|---|---|
| `Tab` / `Shift+Tab` | everywhere | normal focus order |
| `?` or `j` | project list focused | next row, stops at last |
| `?` or `k` | project list focused | previous row, stops at first |
| `Home` / `End` | project list focused | first / last row |
| `Enter` | project link | open case study |
| `Esc` | `/work/[slug]` | return to `/` |

- Single-letter keys work only while focus is inside the project table (WCAG 2.1.4).
  Ignore them when Ctrl, Alt, or Meta is held, or during IME composition.
- The project list is one tab stop with JavaScript (roving tabindex: the focused row
  link has `tabindex="0"`, the rest `tabindex="-1"`). Server-rendered HTML has no
  `tabindex`, so without JavaScript every link remains tabbable.
- A visible hint under the table reads: `?? or j k to move, enter to open`. Hide on
  touch devices (`pointer: coarse`).
- First focusable element is a skip link to the current page's main content (`#main`).

## Project rows
- A real `<table>`. The project cell holds a link to `/work/<slug>`; its `::after` hit
  area covers the row.
- Hover, keyboard focus, and the active row use the same highlight: the `--fill` wipe
  rising from the bottom (280 ms, `transform: scaleY`), with text switching to
  `--fill-fg`. Focus also shows a 2 px `--accent` outline with 2 px offset.
- Modified click (new tab) keeps native behavior. Clicking the already-active row does
  not navigate again.
- `data-active="true"` and `aria-current="page"` stay in sync on `/work/[slug]`.
- After a client-side navigation back to `/` (from `/about`, `/work/[slug]`, or browser
  history), project rows reveal one after another with opacity only: 110 ms linear each
  with a 160 ms total stagger (270 ms worst case, under 300 ms). The reveal never runs on
  initial page load and is skipped under `prefers-reduced-motion: reduce`.

## Case study split-pane (`/work/[slug]`)
- Route-driven (`/work/[slug]`) with persistent `StatusBar` header, so URL, Back button,
  and sharing work.
- On desktop (`>= 768px`): left pane renders the intro and project table with the active
  row highlighted in solid `--fill` (dark `--fill-fg` ink); right pane renders the case
  study (`problem`, `solution`, `impact`, `stack`, `liveUrl`, `repoUrl`, omitting
  missing links). The right pane has a 1 px `--rule` left divider and stays in view while
  scrolling. `[close]` sits inline with the year.
- On mobile (`< 768px`): the left pane is hidden; shows `[close]` and the case study body.
- `Esc` or clicking `[close]` returns to `/`.
- Unknown slug returns 404.
- Nav and footer link hovers use the `.slot-link` vertical roll (280 ms, `transform`
  only, clone in `--accent`).

## Desktop fixed layout (`>= 1024px` wide AND `>= 600px` tall)
- App shell is `100dvh` tall (`overflow: hidden` on `body`); the page itself does not scroll.
- Header, content, and footer sit in a 60% left column (`minmax(0, 3fr)`); the right 40% (`minmax(0, 2fr)`) is reserved for the case study on `/work/[slug]` and stays empty otherwise.
- Opening or closing a project does not move or resize the left column.
- Only these regions scroll: project rows (with sticky `thead`), `/about` content (`Bio`, `Skills`, `Principles`), and the right case study panel. Each scroll region is keyboard-focusable (`tabIndex={0}`) with a visible `:focus-visible` outline.
- Keyboard project movement (`??`/`j`/`k`/`Home`/`End`) keeps the focused row in view.
- Smaller or shorter viewports (including `1280x500` and 200% zoom) fall back to normal page scrolling.

## `/about`
- Dedicated route with `Bio`, `Skills`, and `Principles` in one content column and a
  left `Contents` sidebar from 768 px (`Bio`, `Skills`, `Principles` links).
- The active Contents item uses `--fill` / `--fill-fg` (horizontal `interactive-fill`
  wipe) and `aria-current="location"`; it updates when a section link is selected.
- Clicking a Contents item scrolls only the About scroll container (on desktop fixed layout) to that section's top; clicking `Bio` always scrolls to `scrollTop = 0`. Repeated clicks behave consistently.
- Visiting `/about#skills` or `/about#principles` (including from the navbar) scrolls the inner container to that section and highlights it in Contents; manual scrolling updates the Contents highlight to match the section at the top.
- Below 768 px the sidebar wraps above the content and the grid becomes one column.
- Skills bars are in `ProficiencyBar` below.

## Dot portrait (`/about`, desktop)
- On `/about` only, the portrait pane spans from the right edge of the About text
  column to the viewport right edge between the header and footer, so the text column
  width, header, and footer stay unchanged. It resizes with the window without
  stretching or cropping the portrait, and the canvas does not cover links or the
  scrollbar.
- The portrait pane lazy-loads a raw WebGL dot-particle portrait from
  `public/portrait/portrait.png` and `depth.png` only at
  `(min-width: 1024px) and (min-height: 600px)`.
- Moving the pointer scatters only dots within a small radius of the pointer using
  per-dot random offsets; they ease back into place over about 0.5 s as the pointer moves
  away. Dots outside the radius stay still apart from a very slight turn toward the
  pointer. Dots fade into the background along the bottom edge. Displacement is applied
  in the vertex shader.
- The portrait renders only while motion is settling and stops its animation loop when
  idle; it pauses while the tab is hidden and resumes if motion is still pending.
- Dot and background colors come from the `--fg` and `--bg` theme tokens and re-read when
  the theme changes. Lightness is theme-aware: charcoal keeps brighter dots; paper uses
  dark ink dots, stronger and slightly larger in darker photo areas, with bright areas
  keeping at least ~35% strength so the face and shirt outline stay visible.
- Under `prefers-reduced-motion: reduce`, pointer movement produces no scatter and no
  turn.
- On `webglcontextlost` the canvas calls `preventDefault()` and shows the `<img>` fallback
  after a short delay; on `webglcontextrestored` it rebuilds the shaders/buffers and
  redraws the portrait, clearing the fallback. If WebGL is unavailable it keeps the still
  `<img>` fallback.

## Status bar and theme
- Header (`StatusBar`) stays persistent across `/`, `/work/[slug]`, and `/about`, sticky
  with `--bg` background.
- Nav links: `work` (`/#work`), `skills` (`/about#skills`), `about` (`/about`).
- `contact` is a `mailto:` link (`Portfolio inquiry` subject) using `contact.email`.
- Theme defaults to charcoal, whatever the system setting. The toggle saves `light` or
  `dark` in `localStorage` (wrapped in try/catch) and sets `data-theme` on `<html>`
  before first paint.
- The toggle is a button whose accessible name states the action: "Switch to light
  theme".
## UI sounds (desktop only)
- Always on (no toggle, no saved setting), but only active at `(min-width: 1024px) and (min-height: 600px)`; inactive on mobile and short viewports.
- Generated with the Web Audio API (no audio files or extra dependencies):
  - Hover / keyboard focus / `??` or `j`/`k` movement: soft ~40 ms triangle-wave tick
    (`1320 Hz` to `880 Hz`), low gain.
  - Click: crisp ~80 ms 8-bit square-wave blip (`880 Hz` to `660 Hz`), low gain.
- Plays only on navbar (`body > header a`, `body > header button`), footer (`body > footer a`,
  `body > footer button`), `/about` `Contents` links (`nav[aria-label="About sections"] a`),
  and project rows (`tr.project-row`), never on body text or case-study body links.
- Hover plays once on entering an item (not while moving inside it) and is throttled to
  at most once every 50 ms.
- `AudioContext` is created/resumed only on the first click or key press; sounds before
  that are skipped silently. Sound playback never delays navigation.

## Contact
- The contact section was removed from the home page. Footer keeps `[copy email]`.
- Navbar `contact` is a real `mailto:` link (`Portfolio inquiry` subject) so it works without JavaScript. On desktop (`>= 1024px` and `>= 600px`), a normal click opens a native `<dialog>` confirmation (`showModal()`): title "Send me an email?", shows the address, and offers `[default email app]` (mailto), `[gmail]`, `[outlook]` (web compose links, new tab, `noopener noreferrer`), `[copy email]`, `[cancel]`. `Esc`, `[cancel]`, and backdrop click close it; focus returns to `contact`. Ctrl/Meta/middle click keeps native link behavior.
- `[copy email]` (footer or dialog) changes to `[copied]` for 2s. If clipboard access fails, show the address as selectable text.
- The availability status line is shown under the intro.

## Proficiency bars
Block characters are `aria-hidden`; the word beside them is the accessible value.
Levels: `learning` (3/10), `working` (6/10), `daily` (8/10), `deep` (10/10).
No percentages.