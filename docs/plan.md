# Little Lark – plan

Status: **approved. Implementation starts only when Leo says go.** Requirements live in `brief.md`; this file holds the verified
Figma findings, decisions and build order.

## Inputs still needed

| Input | Where it goes | Blocks |
| --- | --- | --- |
| Design tokens and exact font weights | `docs/design-specs.md` | Step 1 |
| Frame exports (screens, components) | `docs/figma/` | Step 1 and every visual check |
| Icon SVGs used in the design | `src/assets/icons/` | Step 3 |
| Delivery times: Happy Hands Trading, Nordic Play Supply | `docs/brief.md` | Step 12 |

No Figma MCP or Chrome access. Anything missing from these inputs is a question, not a guess.

## Verified Figma findings

Read from layer metadata and frame notes. Sizes in px. Colours, type and effects are not verified yet.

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
- Desktop points 6, current week 10. The mobile frame has no separate point layers: check the export.
- The area closes at the 250 line. The average line spans the full plot width.

### Best seller viewer

- Zoom 1x to 2x. Rotate buttons turn 45°. Never rotates on its own.

## Decisions

### Layout

- The sidebar stays fixed on desktop; only the main area scrolls, and only when needed.
- Everything except the chart row takes 534 of the main area's height. At 1280 x 800 the main area is
  776 high, so a chart row that avoids all scrolling would be 242. That is too small for the viewer.
- The chart row therefore shrinks from 466 to a minimum of **380**, leaving about 138 of scrolling at
  1280 x 800. Provisionally accepted.
- Step 13 checks whether tighter vertical gaps, using existing spacing tokens, reduce that scrolling.
  The 380 minimum stays. Record the final trade-off here, for the README.
- On screens taller than 1024 the chart row stays at 466 and spare space is left below.
- 481–1279px keeps the mobile structure and uses the extra width.

### Fonts

- Playfair Display and Lato from Google Fonts, in the exact weights used in Figma.
- Served locally as WOFF2 files from `src/assets/fonts/`, no request to Google at runtime.

### State

- `App`: selected product and whether the panel is open. The product stays set during the closing
  animation. The row highlight follows the open state.
- Restock panel: quantity and supplier, reset on every open, including reopening the same product.
- Chart: active point. Viewer: rotation, zoom and load status.
- Everything else is derived. No context or state library.

### Restock panel

- One native `<dialog>` with `showModal()`, shared by desktop and mobile.
- Closes with the close button, Cancel, Esc, backdrop and Place reorder. Inventory never changes.
- Native `<select>` using Chrome's customisable styling (`appearance: base-select`). If that gets
  complicated, use the standard native select.
- Esc with the dropdown open must close only the dropdown. Test in Chrome.
- Quantity: whole numbers, minimum 1, no maximum. Invalid values show the Error variant and block submit.

### Products

- Desktop table and mobile list are both rendered and switched with CSS. Both use the same data and helpers.
- Each product has one real button that covers its row, giving keyboard access and focus restoration.

### Viewer

- Model and fallback image are imported from `src/assets`; the model uses `?url`.
- Loaded lazily, so three.js does not delay the dashboard.
- Loading: 0° render. Failure: the same render, a subtle message and all viewer controls disabled.
- A zoom button at its limit uses the grey state from the design.
- Zoom buttons change zoom by 0.25x per click. Buttons, scroll and pinch share the same 1x–2x limits.
- Scroll over the viewer zooms first. Once the limit in that scroll direction is reached, the page scrolls.
- Touch: horizontal drag rotates, vertical drag scrolls the page, two-finger pinch zooms.
  Use `touch-action: pan-y` where appropriate and verify that the gestures work together.
- Rotation is around the vertical axis only.
- The 45° renders are visual references only and are not shipped.

### Chart

- W48 tooltip is closed on load. Tooltips show on hover, focus and tap.

### Interaction states

Figma has no Pressed variants, and no Focus variants for nav items and rows. Derived from tokens:

| State | Rule |
| --- | --- |
| Pressed | One step darker than the hover token. If no darker token exists, mix the hover token with the darkest text token. |
| Focus | One shared ring on every control, taken from the Button Focus variant. |
| Reduced motion | No slides or smooth rotation; state changes are immediate. |

The exact token per component is added here in step 1, for review, once `design-specs.md` exists.

- Inactive nav items and filter tabs have hover and focus states but no action.
- Inventory has `aria-current="page"`.

## Deviations from Figma

| Deviation | Reason |
| --- | --- |
| Mobile KPI cards in a row share the height of the taller card (Figma: 132 beside 150) | Intentional: tidier row |
| W48 tooltip closed on load (shown in screen 01) | It is a hover/focus state |
| Shorter chart row and possible scrolling at 1280 x 800 | Keeps the viewer usable |
| Added pressed and focus states | Required by the brief, missing in Figma |
| Added viewer loading and failure states | Missing in Figma |

## Structure

```text
src/
  assets/       model, renders, icons/, fonts/
  styles/       tokens.css, global.css
  data/         inventory.ts    products, store totals, weekly sales, suppliers
  lib/          inventory.ts    getStatus, weeklyRate
  components/   one folder per component: .tsx and .module.css
  App.tsx
```

Approved dependencies, added in step 6: `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`.

## Build order

Each step covers desktop and mobile, ends with build, lint and a visual check, then stops for review.

1. Tokens, fonts and global styles; remove the Vite demo (the build fails until then, because its images were deleted).
2. Data and shared functions.
3. Icons, Button, Icon button, Badge, Product thumbnail.
4. Page shell: sidebar, app bar, page header.
5. Best seller card with the static render, checked at card heights 466 and 380 and on mobile.
6. 3D viewer: model, rotate, zoom, gestures, loading, failure. Early because it carries the greatest technical risk.
7. KPI cards.
8. Products card: header and filter tabs.
9. Desktop table.
10. Mobile list.
11. Restock panel: open, close, focus, animation.
12. Restock form: quantity, supplier, validation.
13. Chart: axes, line, area, average. Then check the full dashboard at 1280 x 800, including tighter gaps.
14. Chart tooltips.
15. Final check at 320, 393, 480, 768, 1280 x 800 and 1440 x 1024; README.

Deadline: Monday 21 December, afternoon.
