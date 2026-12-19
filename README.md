# Little Lark – Inventory dashboard

Inventory dashboard for a fictional children's store, built from the Figma design: KPI cards, a weekly sales chart, a 3D
best-seller viewer, a products table (a list on mobile) and a restock side panel.

Live demo: https://leomacode-little-lark-yecg-omega.vercel.app/

## Run locally

Requires Node 22.13+ or 24+ (`package.json` engines; `.nvmrc`: 22).

```sh
npm ci
npm run dev      # development server
npm run build    # type-check and production build in dist/
npm run lint
```

## Stack and why

- **Vite 8, React 19, strict TypeScript (`strict: true`).** `npm run build` type-checks with `tsc -b` before Vite builds,
  so a type error fails the build.
- **CSS Modules with design tokens.** All tokens live as CSS custom properties in `src/styles/tokens.css`, taken from
  `docs/design-specs.md`; components use semantic design tokens for design-system colours; the 3D viewer's shadow is a
  component-specific value.
- **Chart.** I chose a hand-built SVG chart instead of a chart library: it reproduces the measured curve from Figma and keeps
  text and strokes unscaled.
- **React Three Fiber** for the 3D viewer. Loaded lazily so three.js doesn't delay the dashboard, and it draws only on demand,
  so no frames run while idle. No drei: the model loader comes with three.js.
- **Native `<dialog>`** for the restock panel, shared by desktop and mobile. The browser handles the focus trap, Esc, the
  backdrop click and returning focus to the row.
- **Self-hosted fonts** (Fontsource): Playfair Display and Lato, only the weights Figma uses, no external font CDN.
- **lucide-react, pinned to 0.525.0.** The Figma icon names and shapes match Lucide; version 1.x redrew some of them,
  including menu and smile.

## Project structure

```text
src/
  assets/       3D model and renders
  styles/       tokens.css, global.css
  data/         products, store totals, weekly sales, suppliers
  lib/          shared logic: getStatus, weeklyRate, weekChange
  components/   one folder per component: .tsx and .module.css
  App.tsx
docs/
  brief.md          assignment requirements
  plan.md           approved plan: Figma findings, decisions, build order
  design-specs.md   design tokens
  ai-log.md         decisions and corrections per step
  figma/            screen, component and designer-note exports
CLAUDE.md           rules for Claude Code
```

## How I worked with AI (Claude Code and Codex)

Before writing any code, I set up the scope in the repo: the brief, an implementation plan with 15 small
steps, and the design tokens. The Figma MCP hit its plan limit, so I extracted the colours, typography,
spacing and effects by hand into `docs/design-specs.md`, and exported the screens as references.
`CLAUDE.md` holds the rules Claude Code had to follow: stay within the step, use only the documented
tokens, don't invent requirements, and never commit or push. For each step, Claude Code implemented it,
I reviewed the changes and checked the result in the browser against the Figma exports, and then
independent reviews checked the step: a fresh Claude Code session and OpenAI Codex, which also reviewed the
finished project, so the code wasn't reviewed by the session that wrote it. I decided which findings to fix, then
committed and pushed myself. Decisions and corrections are recorded in `docs/ai-log.md`.

Testing wasn't required, so I didn't add a test suite. Before coding, I ran the Modern Web Guidance skill,
so Claude Code built the components to current accessibility and web standards from the start. I then
verified the result with build and lint, manual checks at 320–1440 px with mouse and keyboard, and on a real iPhone,
axe (0 violations), and Lighthouse on the production site on 19 Dec (Performance / Accessibility / Best Practices:
desktop 100 / 100 / 100, mobile 98 / 100 / 100). The reviews still caught real problems, such
as a tooltip fix that hid the next chart point from the mouse at 1280 px, and a pressed row colour that dropped
the low-stock text below WCAG AA. My own checks caught things the tools missed, like the supplier text
not being vertically centred. Testing on a real iPhone found problems that Chrome's device emulation never showed: the
page zoomed in when the quantity field got focus, and with the on-screen keyboard open the page behind the panel scrolled
and showed through. Some decisions were mine rather than the AI's, such as the quantity limit,
reusing an existing token for the pressed rows, and the layout for the undesigned widths.

## Decisions and trade-offs

- **Intermediate widths (481–1279 px).** Figma defines mobile from 320 to 480 px and desktop from 1280 px. I kept the mobile
  structure and used the extra width, without a tablet layout: the chart grows taller as it widens, and the filters stay full
  width up to 480 px as designed, then keep the width they have at 480 px (414 px). In a real project I'd confirm this with the
  designer; for this assignment I documented it as a decision.
- **1280 x 800.** Kept the Figma spacing; the page scrolls about 138 px. Tighter token-based gaps would have saved only 28 px
  and moved every gap away from Figma.
- **Chart values from the data.** The average line and the week-over-week percentages in the tooltips are calculated from the
  weekly sales, not hard-coded.
- **No invented delivery times.** Only Tiny Steps Toys BV has a documented delivery time, so only it shows one.
- **Pressed rows** use the existing `bg/selected` token instead of a new derived colour: the low-stock count keeps 4.61:1
  contrast (4.35:1 on `bg/muted`, below AA).
- **Quantity limit.** Whole numbers from 1 to 999999 (leading zeros are ignored). The maximum is a technical input limit, not
  a business rule; the brief defines no maximum. There is no `maxLength`: the field keeps everything typed or pasted, and
  validation blocks a larger number with "Enter a number up to 999999."
- **Initial focus on touch devices.** The brief gives the quantity field initial focus. On touch devices that opened the
  on-screen keyboard immediately, covering half the panel, so there the panel heading gets focus instead and the user taps
  the field when needed. On desktop the quantity field keeps initial focus as specified.

## Known limitations

- Built for the latest Chrome, as the brief allows. Safari doesn't close the panel on a backdrop click (`closedby` has
  no fallback), and browsers without `appearance: base-select` show the standard select instead of the styled one.
- Tested on one iPhone (Safari and Chrome); not tested on Android, with a real screen reader or in forced-colours mode.
- On iOS, the quantity and supplier fields use 16px text (Figma: 14px) to prevent Safari's auto-zoom. Below about 405 px
  the supplier text wraps to two lines and the field grows taller.
- The 3D chunk is over 500 kB (three.js). It is lazy-loaded separately from the main bundle, so it doesn't affect the initial load.
- The console shows a `THREE.Clock` deprecation warning from React Three Fiber internals, with no functional impact.

## What I'd improve with more time

- Automated visual regression and accessibility tests (axe) in CI, so the manual pixel and axe checks run on every change.
- Test on real phones, with a screen reader and in forced-colours mode.
- A smaller 3D bundle, to bring the three.js chunk under 500 kB.
- Update React Three Fiber once it no longer uses the deprecated `THREE.Clock`.
- Unit tests for the shared logic (status, weekly change, quantity validation).
