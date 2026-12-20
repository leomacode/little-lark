# Little Lark – plan

Status: **implemented.** Requirements live in `brief.md`; this file holds the verified
Figma findings, decisions and build order. Approved deviations listed here win over the Figma exports.

## Inputs still needed

None.

Available: the Components page export, `docs/figma/components.png`. It covers component states, the input
error and disabled variants, selected product rows, and all eight viewer angles at 1x and 2x zoom.

No Figma MCP or Chrome access. Anything missing from these inputs is a question, not a guess.

## Verified Figma findings

Read from layer metadata, frame notes and the exports in `docs/figma/`. Sizes in px. All design tokens,
including colours and shadows, are in `design-specs.md`.

### Desktop, 1440 x 1024

- Page inset 12. Sidebar 232 wide, gap 12, main area 1172 x 1000.
- Main area padding: 16 top, 20 sides, 16 bottom. Gap between sections 16.
- Page header 52. KPI row 132, four equal columns, gap 16.
- Chart row 466: chart card 796, best seller card 320, gap 16.
- Products card 270: header 70, table header 42, three rows of 52.
- Table columns: Product (fills), Category 140, Age 110, Stock 100, Price 100, Status 150, Open 40; gap 16.
- Restock panel 440 wide, inset 12 from the top, right and bottom.

### Mobile, 393

- Sticky app bar 53. Content padding 16, gap between sections 16.
- KPI grid: two columns, gap 12.
- Chart card 268, best seller card 420, products card 398 with list items of 91.
- The menu button is visual only.

### Chart

- Y axis 250–450 with grid lines at 250, 350 and 450.
- Six equal columns; each point is centred in its column.
- Points 6, current week 10, on desktop and mobile.
- The line flattens at every point: cubic Bézier segments with both control points halfway between the weeks.
  Measured on W43–W44; the other segments look the same.
- W48 tooltip on desktop: 141 x 52, 15 above the point's centre, right edge 14.5 to the right of it.
- The area closes at the 250 line. The average line spans the full plot width.

### Best seller viewer

- Zoom 1x to 2x. Rotate buttons turn 45°. Never rotates on its own.
- Dashed ring at 1x: ellipse of about 236 x 50, 5 dash and 5 gap, `border/accent` at 50% opacity. Arrowhead on
  the right, pointing down, `border/accent` at 80%.
- The 2x references show the ground shadow but no ring. The model in them is about 1.9 times its 1x size.
- A disabled zoom button has 40% opacity; a disabled Button 45%.

### Component details

- Status bars: three bars, each 3 wide with a gap of 2, heights 6, 8 and 10, aligned at the bottom. Filled bars use
  the status colour, the others the same colour at 30% opacity. In stock fills 3, Low stock 1, Out of stock 0.
- Thumbnail colours are set per product: books teal, rings blue, biplane green.
- The Products card and Overview icons use `icon/primary`, unlike the component defaults (`icon/accent`, `icon/secondary`).

## Decisions

### Layout

- The sidebar stays in place on desktop while the document scrolls, and only when needed (see Deviations).
- Everything except the chart row takes 534 of the main area's height. At 1280 x 800 the main area is
  776 high, so a chart row that avoids all scrolling would be 242. That is too small for the viewer.
- The 380 minimum applies to the whole chart row (both cards). The 3D area fills the height left in its card.
- The chart row therefore shrinks from 466 to a minimum of **380**, leaving about 138 of scrolling at
  1280 x 800. Provisionally accepted.
- Step 13 checked tighter vertical gaps with existing spacing tokens. Measured at 1280 x 800: 138 of scrolling. The
  tightest token-based option (section gaps 16 → 12, main padding 16 → 12, page inset 12 → 8) saves 28, leaving 110.
  Approved: keep the Figma spacing and accept 138 of scrolling at 1280 x 800, because tightening saves only 28px and
  moves every gap away from Figma. From a viewport height of 938 up the page no longer scrolls.
- On screens taller than 1024 the chart row stays at 466 and spare space is left below.
- 481–1279px keeps the mobile structure and uses the extra width. The restock panel is full width there too.
- Mobile KPI labels are vertically centred on their icons.

### Fonts

- Playfair Display and Lato, hosted locally through `@fontsource/playfair-display` and `@fontsource/lato`.
- Import only the weights used in Figma: Playfair Display 600, Lato 400 and 700. No external font CDN.
- Import `@fontsource/playfair-display/latin-600.css`, `@fontsource/lato/latin-400.css` and `@fontsource/lato/latin-700.css`.

### Icons

Figma component names (`Icon/<name>`) and shapes strongly match Lucide. Verified from the Figma Components page:
reference size 20 x 20, stroke 1.75 (group name "Icons · 20px · stroke 1.75"), default colour `icon/primary`.

- Use `lucide-react` with named imports. No icon SVG exports needed.
- The 1.75 stroke does not scale with the icon: in the step 3 comparison of all 32 icons, the absolute stroke matched
  the export and the default one was about 17% too light. Size and stroke are set once in `global.css`, not per icon.
- `lucide-react` is pinned to 0.525.0. Version 1.x redrew some icons, including menu and smile; 0.525.0 has the Figma shapes.
- Map older Figma names to current `lucide-react` names (e.g. help-circle → `CircleHelp`, alert-triangle →
  `TriangleAlert`, bar-chart → the matching chart icon). Compare each shape against `components.png` before choosing.
- Match component-specific icon sizes where they differ from 20 (check the exports). Icon buttons: 18.
- Colour with `currentColor` and semantic tokens; never hard-coded colours.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons get an accessible name.
- No icon wrapper component or registry; import icons where they are used.
- Implement only the icons visible on the assignment screens.
- Status bars: CSS or inline SVG, matching the measured geometry. The rotation ring is covered under "Viewer".
- If any other icon has no Lucide match, flag it during that step and ask.

### State

- `App`: selected product and whether the panel is open. The product stays set during the closing
  animation. The row highlight follows the open state.
- Restock panel: quantity and supplier, reset on every open, including reopening the same product.
- Chart: active point. Viewer: rotation, zoom and load status.
- Everything else is derived. No context or state library.

### Restock panel

- One native `<dialog>` with `showModal()`, shared by desktop and mobile.
- Native `<select>` using Chrome's customisable styling (`appearance: base-select`). If that gets
  complicated, use the standard native select.
- Test the Esc order with the dropdown open in Chrome.
- Quantity: digits only, minimum 1, no business maximum. Invalid values show the Error variant with
  "Enter a whole number of 1 or more." and block submit.
- Quantity maximum 999999: technical input limit, not a business rule. Enforced by validation, not `maxLength`, so the entered value
  is never shortened. Over the limit shows "Enter a number up to 999999." (Leo's wording).

### Products

- Desktop table and mobile list are both rendered and switched with CSS. Both use the same data and helpers.
- Each product has one real button that covers its row, giving keyboard access and focus restoration.

### Viewer

- Model and fallback image are imported from `src/assets`; the model uses `?url`.
- Loaded lazily, so three.js does not delay the dashboard.
- Loading: 0° render. Failure (including no WebGL): the same render, the message "3D view unavailable" and all viewer controls disabled.
- A zoom button at its limit uses the grey state from the design.
- Zoom buttons change zoom by 0.25x per click. Buttons, scroll and pinch share the same 1x–2x limits.
- Scroll over the viewer zooms first. Once the limit in that scroll direction is reached, the page scrolls.
- Touch gestures (see `brief.md`): use `touch-action: pan-y` where appropriate and verify that they work together.
- Rotation is around the vertical axis only. Start camera and angle match `toy-biplane-000.png`.
- Right button (↻) adds 45° to the current angle, left (↺) subtracts 45°. Direction checked against all eight
  renders: with each step the side facing the viewer moves right. That is a positive `rotation.y` in
  three.js, and dragging right turns the same way.
- The shadow is identical in the renders checked, so rotate the model and keep camera, lights and shadow still.
- The dashed ring lies on the ground plane in the 3D scene. It stays fixed while the model rotates and zooms
  together with the model. If that isn't feasible, show it only at 1x and report it.
- Keep the ring's arrowhead as drawn, although it points against the ↻ turn. The renders define the rotation direction.
- A 45° turn takes `--duration-slow` (280ms) with `--ease-enter`; instant with reduced motion.
- The 45° renders are visual references only and are not shipped.

### Chart

- Tooltip content is specified in `brief.md`. The shared `weekChange` function calculates the percentage.
- Tooltips are centred above their point and kept inside the chart. W48 keeps its left-side position from the
  desktop reference, on mobile too.

### Interaction states

Figma has no Pressed variants, and no Focus variants for nav items and rows. Derived from tokens:

| State | Rule |
| --- | --- |
| Pressed | One step darker than the hover token. If no darker token exists, mix the hover token with the darkest text token. |
| Focus | One shared ring on every control, taken from the Button Focus variant. |
| Reduced motion | No slides or smooth rotation; state changes are immediate. |

Derived implementation decision, not Figma tokens:

| Component | Hover | Pressed |
| --- | --- | --- |
| Primary button | `bg/accent-hover` | `--color-bg-accent-pressed`: 85% `bg/accent-hover` (#1D4ED8) + 15% `text/primary` (#16161F), mixed in sRGB, about #1C46BC |
| Secondary button, icon button, select, filter tab, inactive nav item | `bg/hover` | `bg/muted` |
| Table row, list item | `bg/hover` | `bg/selected` (#EFF6FF). `text/warning` (#B45309) stock counts keep 4.61:1 (on `bg/muted` 4.35:1, below AA); a clearly visible press with no new token |
| Active nav item, selected row | `bg/selected` | `bg/selected`, unchanged |

Focus ring: 2px solid `border/focus`, directly outside the control.

- Inactive nav items and filter tabs have hover and focus states but no action.
- Inventory has `aria-current="page"`.

## Deviations from Figma

| Deviation | Reason |
| --- | --- |
| Mobile KPI cards in a row share the height of the taller card (Figma: 132 beside 150) | Intentional: tidier row |
| Mobile KPI labels all centred on their icons (Figma centres only "Sold this week") | Consistent alignment |
| The ring may be partly visible at 2x (absent in the 2x references) | It is part of the 3D scene and zooms with the model |
| The blue bar of a selected mobile list item fills the full height (Figma: stops 2px above the divider) | Consistent with the desktop table row |
| Status bars and ring recreated in code instead of exported | Simple shapes; trade-off: matched by measurement |
| W48 tooltip closed on load (shown in screen 01) | It is a hover/focus state |
| Document scrolls with a sticky sidebar instead of a scrolling main area | Same appearance, native touch and keyboard scrolling, no nested scroll container competing with the 3D viewer's wheel zoom |
| Shorter chart row and possible scrolling at 1280 x 800 | Keeps the viewer usable |
| Above 480px (undesigned range) the filter control is capped instead of stretching to the full width; 320–480 stays full width as designed. | Brief and designer note specify full width only for 320–480 |
| Added pressed and focus states | Required by the brief, missing in Figma |
| Added viewer loading and failure states | Missing in Figma |
| iOS only (`@supports (-webkit-touch-callout: none)`): quantity input and supplier select text 16px instead of 14px. Elsewhere 14px as in Figma. On iOS the supplier text wraps to two lines below about 405px (36 → 56px) | Prevent auto-zoom: iOS Safari zooms the page when a focused field's text is under 16px, which left the panel zoomed and cut off. User zoom stays allowed (no `maximum-scale`/`user-scalable`) |
| Touch screens only (`(hover: none) and (pointer: coarse)`, checked with `matchMedia` on open): the restock panel's initial focus is on its heading (`tabindex="-1"`) instead of the quantity input. Elsewhere it stays on quantity | Focusing the input opens the on-screen keyboard, which covers the panel and makes iOS shift the layout (scrolling in the panel jumped to the footer) |
| Touch screens only: while the restock panel is open the body is pinned (`position: fixed`, `top: -scrollY`) and the scroll position restored on close; the panel's scrolling area has `overscroll-behavior: contain`; the backdrop is `100lvh` tall. The panel keeps `inset: 0` | iOS (Safari and Chrome, WebKit) scrolled the page behind the panel despite `overflow: hidden`, and showed the undimmed page below the footer with the keyboard open. Desktop keeps `overflow: hidden` only, because pinning would make the sticky sidebar jump behind the scrim |
| `viewport-fit=cover` with the safe-area insets as body padding (the page stays inside the safe area as before); the full-width restock panel reaches the screen edges, pads its content by the side insets and its footer by the bottom inset. No focus ring on the panel heading, which is focused by script on touch screens (`tabindex="-1"`, not a control) | On iPhones a light-grey strip of page background showed below the panel footer: without `viewport-fit=cover` iOS keeps the page out of the home-indicator area and `env(safe-area-inset-*)` is 0 |

## Known limitations

- 3D chunk > 500 kB (three.js), lazy-loaded in a separate chunk after the page loads (using browser idle time where available), so it stays out of the main bundle.
- Console warning "THREE.Clock: This module has been deprecated": dependency deprecation warning from R3F internals, no functional
  impact. `@react-three/fiber` 9.8.2 creates a `THREE.Clock` in its store; three 0.187 warns about it (deprecated in r183).

## Structure

```text
src/
  assets/       model, renders
  styles/       tokens.css, global.css
  data/         inventory.ts    products, store totals, weekly sales, suppliers
  lib/          inventory.ts    getStatus, weeklyRate, weekChange
  components/   one folder per component: .tsx and .module.css
  App.tsx
```

Approved dependencies, installed only in the step that needs them:

- Step 1: `@fontsource/playfair-display`, `@fontsource/lato`.
- Step 3: `lucide-react`.
- Step 6: `three`, `@react-three/fiber`, `@types/three`; `@react-three/drei` only if needed.

## Build order

Each step covers desktop and mobile, ends with build, lint and a visual check, then stops for review.
After each step, add the task report's point 6 (AI decisions and corrections) to docs/ai-log.md.

1. Tokens, fonts and global styles; replace the remaining Vite template styles.
2. Data and shared functions.
3. Icons, Button, Icon button, Badge, Product thumbnail.
4. Page shell: sidebar, app bar, page header.
5. Best seller card with the static render, checked at card heights 466 and 380 and on mobile.
6. 3D viewer: model, rotate, zoom, gestures, loading, failure. Early because it carries the greatest technical risk.
   Use `frameloop="demand"`. Request a redraw on drag, zoom and each animation frame until the turn ends.
   Keep the drag angle in a ref. Install `@react-three/drei` only if the ground shadow needs it.
   - 6b. Production check. Leo commits and pushes; Vercel deploys on push. Once the deployment has finished, Leo gives the
     production URL. Then verify the production app, GLB loading, asset paths and the browser console.
     Claude never triggers a deployment.
7. KPI cards.
8. Products card: header and filter tabs.
9. Desktop table.
10. Mobile list.
11. Restock panel: open, close, focus, animation.
12. Restock form: quantity, supplier, validation. Empty, decimal or exponent input (`1e3`) is invalid. Validate on submit,
    then live: after the first submit the error always reflects the current input.
13. Chart: axes, line, area, average (`Math.round` over the weekly data: 345.5 → 346). Then check the full dashboard at 1280 x 800, including tighter gaps.
14. Chart tooltips. Verify opening and dismissal for each input method in `brief.md`.
15. Final check at 320, 393, 480, 768, 1279, 1280 x 800 and 1440 x 1024; acceptance checklist; README.

### Acceptance checklist

On top of the verification checklist in `design-specs.md`:

- [ ] `npm ci` succeeds on a fresh clone.
- [ ] Production loads the GLB and images without console errors.
- [ ] The layout switches cleanly between 1279 and 1280.
- [ ] The whole app works by keyboard; focus returns to the selected product when the panel closes.
- [ ] The viewer stops rendering when idle; loading and failure states work.
- [ ] Vertical swipes over the viewer scroll the page.
- [ ] README covers everything listed under Deliverables in `brief.md`.

## Schedule

- Thu 17 Dec: steps 1–6b (foundation, components, shell, 3D viewer, first production check)
- Fri 18 Dec: steps 7–14 (KPI cards, products, restock panel, chart, tooltips). Feature complete.
- Sat 19 Dec: step 15 (final widths check) and polish
- Sun 20 Dec: README, fresh install with npm ci, delivery

Deadline: Monday 21 December, afternoon.
