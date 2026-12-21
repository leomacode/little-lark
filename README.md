# Little Lark – Inventory dashboard

Little Lark is an inventory dashboard for a fictional children's store, built in React and TypeScript from the Figma
design. Check stock levels, explore six weeks of sales, rotate the best seller in 3D, or select a product to prepare a
restock order.

**Live demo:** https://leomacode-little-lark-yecg-omega.vercel.app/

The demo uses fixed data. Placing a reorder closes the panel without changing stock. Navigation, filters and sorting
are visual only, as the assignment specifies.

## Run locally

Requires Node.js 22.13+ (22.x) or Node.js 24+. If you use nvm, run `nvm use` after cloning to select the version in
[`.nvmrc`](.nvmrc).

```sh
git clone https://github.com/leomacode/little-lark.git
cd little-lark
npm ci
npm run dev
```

Open the URL printed by Vite (default: http://localhost:5173). Press Ctrl+C to stop the server, or use a second
terminal for the commands below.

To run ESLint, type-check and build the project, and preview the production build locally:

```sh
npm run lint
npm run build
npm run preview
```

## How I worked with AI (Claude Code and Codex)

I broke the [brief](docs/brief.md) into a [15-step plan](docs/plan.md) before writing any code. When the Figma MCP
reached its usage limit, I extracted the colours, typography, spacing and effects by hand into
[design-specs.md](docs/design-specs.md) and exported the screens for comparison. I used the Modern Web Guidance skill to
establish accessibility and web platform guidelines before implementation. Claude Code then implemented one step at a
time under the rules in [CLAUDE.md](CLAUDE.md): stay within scope, use documented tokens, and don't invent
requirements. I inspected the changes, compared the running app with the Figma exports, and used separate
Claude Code sessions and Codex for independent reviews. I decided which findings to address and approved the
changes. Claude Code then ran the commits and pushes at my request. The [AI log](docs/ai-log.md) records the
decisions and corrections.

The reviews identified several regressions: making the chart tooltips hoverable let the Week 43 tooltip block the
Week 44 point at 1280 px, and pressing a product row reduced the low-stock text contrast below WCAG AA. Codex also
helped diagnose the canvas covering the fallback image after a WebGL failure. My manual checks uncovered two problems
on a real iPhone that desktop emulation missed: input auto-zoom, and background scrolling when the on-screen keyboard
opened. I made the final decisions on quantity validation, reusing an existing token for pressed rows, handling the
undesigned intermediate widths, and simplifying the tooltip logic when incremental fixes kept introducing new edge
cases. With more time, I'd prioritise regression tests for the restock flow and chart interactions, broader
accessibility testing, and a smaller 3D bundle.

## Decisions and trade-offs

- **Intermediate widths (481–1279 px).** Figma defines mobile from 320 to 480 px and desktop from 1280 px. In between,
  I kept the mobile structure without inventing a tablet layout and let the chart grow taller as it widens. The
  filters fill the available width through 480 px, then cap at 414 px to avoid stretching. In a real
  project I'd confirm this with the designer; for this assignment I documented it as a decision.
- **1280 × 800.** I kept the Figma spacing and accepted about 138 px of scrolling. The tightest token-based gaps would
  have saved only 28 px and moved every gap away from Figma.
- **Hand-built SVG chart.** I chose it over a chart library to reproduce the measured Figma curve and keep text and
  strokes unscaled. The average line and the week-over-week percentages are calculated from the weekly sales.
- **No invented delivery times.** Only Tiny Steps Toys BV has a documented delivery time, so only that supplier shows one.
- **Pressed rows** use the existing `bg/selected` token: the low-stock count keeps 4.61:1 contrast, compared with
  4.35:1 on `bg/muted`, which is below AA.
- **Quantity validation.** Orders require a positive whole number. The brief defines no maximum, so I added a technical
  limit of 999,999, not a business rule.
- **Initial focus on touch devices.** The specification gives the quantity field initial focus. On touch devices that
  opened the on-screen keyboard over half the panel, so there the panel heading receives focus instead.

## Stack

- **React 19, strict TypeScript, Vite 8.** The build type-checks with `tsc -b` first.
- **CSS Modules** with the design tokens in [tokens.css](src/styles/tokens.css), taken from the
  [design specifications](docs/design-specs.md).
- **React Three Fiber.** The 3D scene loads in a separate chunk after the page, renders only on demand, and falls back
  to the supplied render while loading or if WebGL fails.
- **Native `<dialog>`** for one restock panel on desktop and mobile, with native focus containment and Esc handling.
- **Self-hosted fonts and `lucide-react`** (pinned to 0.525.0, whose icons match the design).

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

## Known limitations

- Built for the latest Chrome, as the assignment allows. Browsers without `closedby="any"` lack backdrop dismissal,
  and browsers without `appearance: base-select` show the native supplier picker.
- Device testing covered one iPhone; Android, screen readers and forced-colours mode are untested.
- On iOS the quantity and supplier fields use 16 px text (Figma: 14 px) to prevent auto-zoom.
- The lazy-loaded 3D chunk exceeds 500 kB because of three.js, but stays separate from the main bundle. React Three
  Fiber logs a `THREE.Clock` deprecation warning from its internals, with no observed functional impact.

## What I'd improve next

- Visual regression and accessibility checks in CI, plus unit tests for stock status, weekly change and quantity
  validation.
- End-to-end regression tests for the restock flow, chart interactions and the 3D loading and failure states.
- Testing on Android, with a screen reader and in forced-colours mode.
- A smaller 3D bundle, and an update of React Three Fiber once it stops using `THREE.Clock`.
