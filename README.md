# Little Lark – Inventory dashboard

Little Lark is an inventory dashboard for a fictional children's store, built in React and TypeScript from the Figma
design. Check stock levels, explore six weeks of sales, rotate the best seller in 3D, or select a product to prepare a
restock order.

**Live demo:** https://leomacode-little-lark-yecg-omega.vercel.app/

The demo uses fixed data. Placing a reorder closes the panel without changing stock. Navigation, filters and sorting
are visual only, as the assignment specifies.

## Run locally

Requires Node.js 22.13+ (22.x) or Node.js 24+.

```sh
git clone https://github.com/leomacode/little-lark.git
cd little-lark
npm ci
npm run dev
```

If you use nvm, run `nvm use` after cloning to select the version in [`.nvmrc`](.nvmrc). Open the URL printed in the
terminal (default: http://localhost:5173).

Other commands:

```sh
npm run lint     # ESLint
npm run build    # type-check and production build into dist/
npm run preview  # serve the production build locally (run build first)
```

## How I worked with AI (Claude Code and Codex)

I broke the [brief](docs/brief.md) into a [15-step plan](docs/plan.md) before writing any code. When the Figma MCP
reached its usage limit, I extracted the colours, typography, spacing and effects by hand into
[design-specs.md](docs/design-specs.md) and exported the screens for comparison. I used the Modern Web Guidance skill to
establish accessibility and web platform guidelines before implementation. Claude Code then implemented one step at a
time under the rules in [CLAUDE.md](CLAUDE.md): stay within scope, use documented tokens, don't invent requirements,
and never commit or push. After each step I inspected the changes and compared the running app with the exports. A
separate Claude Code session or Codex then reviewed the step independently, so the code was never checked only by the
session that wrote it. I decided which findings to fix, and committed and pushed the changes myself. The
[AI log](docs/ai-log.md) records the decisions and corrections.

The reviews identified several regressions: making the chart tooltips hoverable let the Week 43 tooltip block the
Week 44 point at 1280 px, and pressing a product row reduced the low-stock text contrast below WCAG AA. Codex also
helped diagnose the canvas covering the fallback image after a WebGL failure. My manual checks uncovered additional
issues, including the supplier text alignment and two problems on a real iPhone that desktop emulation missed: input
auto-zoom, and background scrolling when the on-screen keyboard opened. I made the final decisions on quantity
validation, reusing an existing token for pressed rows, handling the undesigned intermediate widths, and simplifying
the tooltip logic when incremental fixes kept introducing new edge cases.

## Decisions and trade-offs

- **Intermediate widths (481–1279 px).** Figma defines mobile from 320 to 480 px and desktop from 1280 px. In between,
  I kept the mobile structure and used the available width without inventing a tablet layout: the chart grows taller
  as it widens, and the filters stay full width up to 480 px as designed, then keep their 480 px width (414 px). In a
  real project I'd confirm this with the designer; for this assignment I documented it as a decision.
- **1280 × 800.** I kept the Figma spacing and accepted about 138 px of scrolling. The tightest token-based gaps would
  have saved only 28 px and moved every gap away from Figma.
- **Hand-built SVG chart.** I chose it over a chart library to reproduce the measured Figma curve and keep text and
  strokes unscaled as the chart resizes. The average line and the week-over-week percentages are calculated from the
  weekly sales, not hard-coded.
- **No invented delivery times.** Only Tiny Steps Toys BV has a documented delivery time, so only that supplier shows one.
- **Pressed rows.** They use the existing `bg/selected` token: the low-stock count keeps 4.61:1 contrast, compared
  with 4.35:1 on `bg/muted`, which is below AA.
- **Quantity validation.** Orders require a positive whole number. The brief defines no maximum, so I added a technical
  limit of 999,999, not a business rule. Overlong input is kept and shows an error instead of being cut off.
- **Initial focus on touch devices.** The specification gives the quantity field initial focus. On touch devices that
  opened the on-screen keyboard over half the panel, so there the panel heading receives focus instead. On desktop the
  quantity field keeps initial focus.

## Stack

- **React 19, strict TypeScript, Vite 8.** The build runs `tsc -b` first, so type errors stop it.
- **CSS Modules with design tokens.** Components use the semantic colour, spacing and type tokens in
  [tokens.css](src/styles/tokens.css), taken from the [design specifications](docs/design-specs.md).
- **React Three Fiber.** The 3D scene loads in a separate chunk after the page has loaded, renders only on demand and
  stops drawing when idle. The supplied render is shown while it loads and if WebGL fails.
- **Native `<dialog>`.** One restock panel for desktop and mobile; native modal behaviour provides focus containment,
  Esc handling and an inert background.
- **Self-hosted fonts and Lucide icons.** Only the Playfair Display and Lato weights used in Figma. `lucide-react` is
  pinned to 0.525.0, whose menu and smile icons match the design.

## Verification

Automated tests were outside the assignment scope, so verification focused on build checks, manual interaction
testing and browser-based quality audits.

- Production build, TypeScript checks and ESLint passed on a fresh `npm ci`.
- Checked from 320 to 1440 px with mouse and keyboard, and tested touch interactions on a real iPhone.
- axe reported zero violations in the tested states.

Lighthouse on the production deployment, 19 December 2026:

| Category       | Desktop | Mobile |
| -------------- | ------: | -----: |
| Performance    |     100 |     98 |
| Accessibility  |     100 |    100 |
| Best Practices |     100 |    100 |

Automated checks were supplemented by manual keyboard, focus and interaction testing.

## Known limitations

- The target browser is the latest Chrome, as the assignment allows. Browsers without support for `closedby="any"`
  lack backdrop dismissal, and browsers without `appearance: base-select` use the native supplier picker.
- Device testing covered one iPhone. Android, screen readers and forced-colours mode are untested.
- On iOS the quantity and supplier fields use 16 px text (Figma: 14 px) to prevent auto-zoom; below about 405 px the
  supplier text can wrap to two lines.
- The lazy-loaded 3D chunk exceeds 500 kB because of three.js, but is kept separate from the main application bundle.
  React Three Fiber emits a `THREE.Clock` deprecation warning from its internals, with no observed functional impact.

## What I'd improve next

- Add visual regression and accessibility checks to CI, with unit tests for stock status, weekly change and quantity
  validation.
- Add end-to-end regression tests for the restock flow, chart interactions and the 3D loading and failure states.
- Test on Android, with a screen reader and in forced-colours mode.
- Reduce the 3D bundle size, and update React Three Fiber once it stops using `THREE.Clock`.

## Project structure

```text
src/
  assets/       3D model and renders
  styles/       tokens.css, global.css
  data/         products, store totals, weekly sales, suppliers
  lib/          shared logic: getStatus, weeklyRate, weekChange
  components/   one folder per component: .tsx and .module.css
docs/
  brief.md          assignment requirements
  plan.md           plan: Figma findings, decisions, deviations
  design-specs.md   design tokens
  ai-log.md         decisions and corrections per step
  figma/            screen, component and designer-note exports
CLAUDE.md           rules for Claude Code
```
