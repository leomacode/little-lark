# Little Lark – assignment brief

Inventory dashboard for a fictional children's store, built from the Figma design.
Scored on: fidelity, responsiveness, polish (microinteractions) and thinking (README).

## Screens

- 01 Dashboard, desktop: 1440 x 1024, must also fit 1280 x 800.
- 02 Side panel: opens when a product is clicked; shows that product.
- 03 Mobile: below 1280px. Designed at 393 wide, fluid from 320 to 480.
  The table becomes a list; the page may scroll; the side panel is full width.

## Data (hard-coded, no API)

| Product                 | SKU      | Category | Price  | Age         | Stock | Sold 4 wk | Suggested |
| ----------------------- | -------- | -------- | ------ | ----------- | ----- | --------- | --------- |
| Bedtime stories box set | BOK-2210 | Books    | €34.50 | 3–6 years   | 0     | 30        | 32        |
| Rainbow stacking rings  | TOY-1042 | Toys     | €18.95 | 6–18 months | 4     | 38        | 36        |
| Sky Hopper biplane      | TOY-2087 | Toys     | €24.95 | 3+ years    | 54    | 72        | 20        |

- Status: stock 0 = Out of stock, 1–10 = Low stock, otherwise In stock.
- Summary cards (store totals, NOT calculated from the 3 products):
  128 products (across 4 categories) · 7 low stock · 3 out of stock · 412 sold this week (+8% vs last week).
- Chart W43–W48: 274, 322, 348, 336, 381, 412. Average line: 346.
- Best seller: Sky Hopper biplane, 18 sold this week, model src/assets/toy-biplane.glb.
- "About N a week" = Math.round(sold over 4 weeks / 4).
  Expected: books 8, rings 10, biplane 18. Verify the rounding against Figma.
- Suppliers: Tiny Steps Toys BV (default), Happy Hands Trading, Nordic Play Supply.

## Behaviour

- Side panel:
  - Closes with ✕, Cancel, Esc and the backdrop. "Place reorder" just closes it.
  - Selected product row is highlighted while the panel is open.
  - Quantity defaults to the suggested value; supplier defaults to Tiny Steps Toys BV.
  - Reset quantity and supplier when opening a product.
  - Esc closes an open supplier dropdown before closing the panel.
  - Closing or submitting the panel never changes the inventory data.
- 3D viewer:
  - Drag to rotate 360°. Rotate buttons turn the model 45° with a smooth animation.
  - Zoom with scroll, pinch or + and −, with the same limits for every input.
  - Disable a zoom button when its limit is reached.
  - Never auto-rotate. Show a supplied render while the model loads.
  - Match the initial camera, orientation, lighting and framing to Figma.
  - "Drag to rotate" hint and "360° view" badge.
- Chart:
  - Smooth line through the six weekly values, area fill beneath it.
  - Dashed average line at 346. Highlight the final point.
  - "W48 · this week" label. Tooltip on every point.
  - X-axis labels shortened to 43–48 on mobile.
- Microinteractions: hover, focus and pressed states on rows, buttons and nav items;
  panel slides in and out; chart tooltips; supplier dropdown opens and closes.

## Not needed

Backend/API, sign-in, working filters, sorting, search, other pages (Overview, Orders,
Settings), real ordering, dark theme, automated tests, older browsers (latest Chrome).

## Figma frame notes

Retrieve through Figma MCP during the initial planning task:

- 01 Desktop: layout dimensions, component states, chart specs, 3D viewer requirements.
- 02 Side panel: field behaviour, quantity constraints, supplier delivery times, states.
- 03 Mobile: layout, navigation behaviour, product list, full-width panel.
- Foundations: colour, type, spacing, radius, elevation and motion tokens.
- Components: variants, states and specs.
  Save verified findings in docs/plan.md. Do not invent missing specifications.

## Decisions

- Mobile-first CSS; desktop breakpoint 1280px.
- 481–1279px: keep the mobile structure and use the extra width naturally. No separate tablet design.
- Shared components and data; separate desktop table and mobile product list.
- Native <dialog> for the restock panel.
- Custom SVG chart; React Three Fiber for the 3D viewer.

## Open questions (resolve during the Figma inspection)

- Supplier delivery times: Tiny Steps Toys BV = 5–7 days (verify); get the other two from Figma.
- Quantity input constraints and validation.
- Mobile hamburger menu behaviour.
- How the desktop layout adapts to fit 1280 x 800 (verify dimensions, spacing and scrolling in Figma).
- Initial 3D camera, rotation direction and zoom limits.
- Any other requirements in the frame notes.
  Ask me about unresolved requirements before implementing the affected component.

## Deliverables

Repo link + README (how to run, 1–2 paragraphs on process, choices, Claude Code use,
what I'd improve). Live demo optional. Send to s.pillai@ridder.com by Mon 21 Dec, afternoon.
