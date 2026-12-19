# Little Lark – Inventory dashboard

Inventory dashboard for a fictional children's store, built from the Figma design: KPI cards, a weekly sales chart, a 3D
best-seller viewer, a products table (a list on mobile) and a restock side panel.

Live: https://leomacode-little-lark-yecg-omega.vercel.app/

## Run locally

Requires Node 22.13 or newer (`.nvmrc`: 22).

```sh
npm ci
npm run dev      # development server
npm run build    # type-check and production build in dist/
npm run lint
```

## Stack and why

- **Vite, React, strict TypeScript.** Kept simple for a one-page app.
- **CSS Modules and CSS custom properties.** All design tokens live in `src/styles/tokens.css`, taken from
  `docs/design-specs.md`; components use semantic tokens only.
- **React Three Fiber and three.js** for the 3D viewer, loaded lazily so three.js doesn't delay the dashboard. No drei:
  the model loader comes with three.js, and the ground shadow and ring are a few simple shapes.
- **Hand-built SVG chart**, as the brief asks.
- **Native `<dialog>`** for the restock panel and a native `<select>` for the supplier.
- **lucide-react, pinned to 0.525.0.** The Figma icons match Lucide; version 1.x redrew some of them, including menu and smile.
- **Fontsource**: Playfair Display and Lato hosted locally, only the weights the design uses.
- No UI library and no state library. State stays local; everything else is derived.

## Project structure

```text
src/
  assets/       3D model and renders
  styles/       tokens.css, global.css
  data/         products, store totals, weekly sales, suppliers
  lib/          shared logic: getStatus, weeklyRate, weekChange
  components/   one folder per component: .tsx and .module.css
  App.tsx
docs/           brief, plan, design specs, Figma exports, AI log
```

## Decisions and trade-offs

<!-- DRAFT: candidates from docs/plan.md (Deviations from Figma and Decisions). Pick the final ones. -->

- Document scrolls with a sticky sidebar instead of a scrolling main area: same look, native touch and keyboard
  scrolling, and no nested scroll container competing with the viewer's wheel zoom.
- At 1280 x 800 the chart row shrinks from 466 to 380px and the page scrolls by 138px, to keep the 3D viewer usable.
  Tighter spacing would have saved only 28px and moved every gap away from Figma.
- 481–1279px (not designed) keeps the mobile structure and uses the extra width; no invented tablet layout. Above 480px the
  filter control is capped instead of stretching to the full width.
- Desktop table and mobile list are separate components, both rendered and switched with CSS, sharing the same data and
  status logic.
- Pressed and focus states added (missing in Figma), derived from the design tokens. Table rows and list items press to
  `bg/selected`, because `bg/muted` would drop the amber stock count below AA contrast (4.35:1).
- Viewer loading and failure states added (missing in Figma). On failure the static render stays with
  "3D view unavailable", and the controls stay focusable but inactive.
- The W48 chart tooltip is closed on load (shown in the desktop frame), because it is a hover/focus state.
- Mobile KPI cards in a row share the taller card's height, and all KPI labels are centred on their icons.
- Status bars and the rotation ring are recreated in code instead of exported, matched by measurement.
- The ring is part of the 3D scene and zooms with the model, so it may be partly visible at 2x.
- The selected mobile list item's blue bar fills the full height, consistent with the desktop row.
- Camera, lights and shadow were fitted to the eight supplied renders rather than guessed. Faults in the model file
  (missing normals, inside-out parts, colour encoding) are corrected while loading.
- Quantity input accepts whole numbers from 1 to 999999; empty, decimal and exponent input (`1e3`) are invalid.

## How I worked with Claude Code

<!-- TODO (Leo): write this section. -->

## Known limitations

- The 3D chunk is over 500 kB (three.js). It is lazy-loaded separately from the main bundle, so it doesn't affect the
  initial load.
- The console shows "THREE.Clock: This module has been deprecated", a dependency warning from React Three Fiber internals
  with no functional impact.

## What I'd improve with more time

- Test on real phones, with a screen reader and in forced-colours mode; so far touch was simulated in Chrome.
- Make filtering and sorting work; the controls are visual only, as the brief allows.
- Update React Three Fiber once it no longer uses the deprecated `THREE.Clock`.
- Add unit tests for the shared logic (status, weekly change, quantity validation).
