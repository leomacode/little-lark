# Little Lark – Inventory dashboard

Little Lark is an inventory dashboard for a fictional children's store. Check stock levels, explore six weeks of sales,
rotate the best seller in 3D or select a product to preview a restock order.

[Open the live demo](https://leomacode-little-lark-yecg-omega.vercel.app/)

The demo uses fixed data. Placing a reorder closes the panel without changing stock. Navigation, filters and sorting are visual only.

## Run locally

Requires Node.js 22 (22.13 or later) or Node.js 24+; Node 23 is not supported (check with `node -v`). With nvm, run `nvm use` to switch to the version in
[`.nvmrc`](.nvmrc).

1. Clone the repository and go into the folder:

   ```sh
   git clone https://github.com/leomacode/little-lark.git
   cd little-lark
   ```

2. Install dependencies:

   ```sh
   npm ci
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

   Then open the URL it prints (by default http://localhost:5173). Stop it with Ctrl+C.

Other commands (stop the dev server first, or use another terminal):

```sh
npm run lint
npm run build    # type-check and production build into dist/
npm run preview  # serve the production build locally
```

Preview needs a successful build and keeps the terminal busy until you press Ctrl+C.

## Stack and why

- **React 19, strict TypeScript and Vite 8.** The build runs `tsc -b` first so type errors stop the build.
- **CSS Modules and design tokens.** Components share semantic colours, spacing and typography through
  [CSS custom properties](src/styles/tokens.css) based on the [design specifications](docs/design-specs.md).
- **Hand-built SVG chart.** I matched the curve in Figma while keeping text and stroke widths consistent as the chart resizes.
- **React Three Fiber.** The 3D scene loads in a separate chunk after the page loads, using browser idle time where
  available. It renders on demand and stops drawing when idle. Three.js includes the GLB loader, so I didn't need drei.
- **Native `<dialog>`.** Desktop and mobile share one restock panel. The browser keeps focus inside it, makes the
  background inert and handles Escape. If the layout changes while the panel is open, the app returns focus to the
  visible button for the same product.
- **Self-hosted fonts.** I used Fontsource to bundle only the Playfair Display and Lato weights used in Figma.
- **Lucide icons.** I pinned `lucide-react` to 0.525.0 because its menu and smile icons closely match the design.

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

I broke the [brief](docs/brief.md) into a [15-step plan](docs/plan.md). When the Figma MCP reached its usage limit,
I extracted the colours, typography, spacing and effects by hand and exported the screens for comparison. I used
Modern Web Guidance to set accessibility and web platform guidelines, then asked Claude Code to implement one step
at a time under the rules in [CLAUDE.md](CLAUDE.md). I inspected the changes and compared the running app with the
exports. Fresh Claude Code sessions and Codex provided independent reviews. I chose which findings to fix and
committed and pushed the changes myself. The [AI log](docs/ai-log.md) records the decisions and corrections.

After a change to make tooltips hoverable, the Week 43 tooltip blocked the Week 44 point at 1280 px. The reviews caught
that regression and showed that pressing a row dropped the low-stock count below WCAG AA contrast requirements.
I chose an existing colour token that kept the text readable. Codex also helped diagnose and test a fix for the
canvas covering the fallback image when WebGL failed. My own checks caught the supplier text sitting off-centre.
On a real iPhone I found two issues that desktop emulation missed. Safari zoomed in when the quantity field
received focus, and the page behind the panel scrolled into view when the keyboard opened. Those findings
led me to change the initial focus and scroll handling on touch devices.

## Decisions and trade-offs

- **Intermediate widths (481–1279 px).** Figma specifies mobile at 320–480 px and desktop from 1280 px. In between,
  I kept the mobile structure and let the chart grow taller as it widens. The filters fill the available width
  through 480 px, then cap at 414 px to avoid stretching.
- **1280 × 800.** I kept the Figma spacing and accepted about 138 px of scrolling. Tighter gaps would save only 28 px.
- **Shared data.** The desktop table and mobile list use the same products and stock thresholds. The weekly sales
  figures drive both the chart average and the percentage changes in the tooltips.
- **Delivery times.** Only Tiny Steps Toys BV has a documented delivery time, so only that supplier shows one.
- **Pressed rows.** The low-stock count has 4.61:1 contrast on `bg/selected`, up from 4.35:1 on `bg/muted`.
- **Quantity validation.** Orders require a positive whole number. I added a technical limit of 999,999.
  If someone pastes a larger number, the form keeps the full value and shows an error on submission.
- **Initial focus.** On touch devices the panel heading receives focus so the keyboard stays closed until the user
  taps the field. On desktop the quantity field receives focus.

## Verification

- Production build, TypeScript checks and ESLint passed.
- I checked layouts from 320 to 1440 px with a mouse and keyboard, and tested touch interactions on an iPhone in Safari and Chrome.
- axe reported zero violations in the tested states.

Lighthouse measured the following scores on the production deployment on 19 December 2026.

| Metric | Desktop | Mobile |
| --- | ---: | ---: |
| Performance | 100 | 98 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |

These scores describe that run. Automated checks cover only part of the accessibility review.

## Known limitations

- The target browser is the latest Chrome. Backdrop dismissal depends on `closedby="any"`. Browsers without
  `appearance: base-select` show their standard supplier picker.
- Device testing covered one iPhone. Android, screen readers and forced-colours mode remain untested.
- On iOS the quantity and supplier fields use 16 px text to prevent auto-zoom. Below about 405 px the supplier
  text can wrap to two lines.
- The separate 3D chunk exceeds 500 kB. React Three Fiber also logs a `THREE.Clock` deprecation warning.

## What I'd improve with more time

- Add visual regression and axe checks to CI, plus unit tests for stock thresholds, weekly changes and quantity validation.
- Test on Android, with a screen reader and in forced-colours mode.
- Investigate reducing the 3D bundle size and update React Three Fiber when it replaces `THREE.Clock`.
