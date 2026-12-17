# Little Lark – assignment brief

Inventory dashboard for a fictional children's store, built from the Figma design.
Scored on: fidelity, responsiveness, polish (microinteractions) and thinking (README).

## References

- Frames: `docs/figma/01-desktop.png`, `02-side-panel.png`, `03-mobile.png`, `components.png`.
- Original designer notes: `docs/figma/notes-01.png`, `notes-02.png`, `notes-03.png`.
- Measurements: "Verified Figma findings" in `plan.md`.
- Use the tokens in docs/design-specs.md.
- Exports win on exact wording.
- Requirements below include the Figma frame notes, verified from the Screens page.
- Implement only the components and variants used on the three screens.
- Do not invent missing specifications. Ask me about unresolved requirements before implementing the affected component.

## Screens

- 01 Dashboard, desktop: 1440 x 1024, must also fit 1280 x 800 (limited scrolling in the main area is accepted, see plan.md).
  - Sidebar and side panel have rounded corners and outer margins.
- 02 Side panel: opens when a product is clicked; shows that product (data in the table below).
- 03 Mobile: below 1280px. Reference width 393, fluid from 320 to 480; 481–1279px follows the strategy under Decisions.
  - The page may scroll vertically. No horizontal overflow.
  - The table becomes a list; tapping a product opens the same side panel, full width.
  - The menu button is visual only.

### Text and layout that differ between desktop and mobile (fidelity!)

| Place              | Desktop                                                | Mobile                                                                             |
| ------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Page subtitle      | 128 products · Last synced today at 09:41              | 128 products · Synced today at 09:41                                               |
| 4th KPI card label | Units sold this week                                   | Sold this week                                                                     |
| Products subtitle  | Needs attention first · select a product to restock it | Needs attention first · tap to restock                                             |
| Chart x-axis       | W43 … W47, "W48 · this week" (bold)                    | 43 … 47, 48 (bold)                                                                 |
| Chart legend       | "Units sold" and "6-week average"                      | Hidden                                                                             |
| Product filters    | Beside the section title                               | Full available width                                                               |
| Product row        | Separate columns                                       | "TOY-1042 · Toys · €18.95", then badge + "4 in stock" (no count when out of stock) |

## Data (hard-coded, no API)

| Product                 | SKU      | Category | Price  | Age         | Stock | Sold 4 wk | Suggested |
| ----------------------- | -------- | -------- | ------ | ----------- | ----- | --------- | --------- |
| Bedtime stories box set | BOK-2210 | Books    | €34.50 | 3–6 years   | 0     | 30        | 32        |
| Rainbow stacking rings  | TOY-1042 | Toys     | €18.95 | 6–18 months | 4     | 38        | 36        |
| Sky Hopper biplane      | TOY-2087 | Toys     | €24.95 | 3+ years    | 54    | 72        | 20        |

- Status: stock 0 = Out of stock, 1–10 = Low stock, otherwise In stock.
- Summary cards (store totals, NOT calculated from the 3 products):
  128 products (across 4 categories) · 7 low stock · 3 out of stock · 412 sold this week (+8% vs last week).
- Chart W43–W48: 274, 322, 348, 336, 381, 412. Average line: 346, calculated from these values (345.5, rounded).
- Best seller: Sky Hopper biplane, 18 sold this week, model src/assets/toy-biplane.glb.
- "About N a week" = Math.round(sold over 4 weeks / 4).
  Confirmed: the side panel export shows "About 10 a week" for the rings.
- Suppliers: Tiny Steps Toys BV (default), Happy Hands Trading, Nordic Play Supply.

## Behaviour

### Side panel

- Closes with ✕, Cancel, Esc and the backdrop. "Place reorder" just closes it.
- Closing or submitting the panel never changes the inventory data.
- While the panel is open, the selected table row or mobile list item has a blue left border and light-blue background.
- Reset quantity and supplier when opening a product. Footer actions stay anchored at the bottom.
- Quantity:
  - Defaults to the suggested value, has a "units" suffix and receives initial focus.
  - Helper text below the input: "Suggested: 36 units." (value per product).
  - Invalid input uses the designed Error variant: red border and red helper text.
- Supplier:
  - Defaults to Tiny Steps Toys BV. A native select is fine.
  - Format: "Tiny Steps Toys BV · delivers in 5–7 days", with a truck icon.
  - Only Tiny Steps Toys BV has a delivery time. The other two show their names only; don't invent delivery times.
  - Esc closes an open supplier dropdown before closing the panel.

### 3D viewer

- Dragging rotates the model continuously through 360°, without snapping to 45° steps.
- Rotate buttons turn the model 45° from its current angle with a smooth animation. After a free drag they do not
  snap back to a fixed angle grid.
- Zoom with scroll, pinch or + and −, from 1× to 2×, with the same limits for every input.
- Disable a zoom button when its limit is reached: zoom-out at 1×, zoom-in at 2×.
- Mobile: a horizontal one-finger drag rotates, vertical gestures scroll the page, pinch zooms.
  The rotate and zoom buttons work too.
- Never auto-rotate. Show a supplied render while the model loads.
- Match the initial camera, orientation, lighting and framing to `toy-biplane-000.png`.
- Render order 000, 045, 090… defines the rotation direction: right button (↻) turns towards the next render, left (↺) towards the previous.
- References cover eight rotation angles at 45° intervals, at both 1× and 2× zoom.
- "Drag to rotate" hint and "360° view" badge.

### Chart

- Smooth line through the six weekly values, area fill beneath it.
- Y axis 250–450, labels 250 / 350 / 450.
- Dashed average line at 346. Highlight the final point.
- X-axis labels and legend: see the desktop/mobile table above.

#### Tooltip

- On every point. Closed on load; opens on hover (desktop), keyboard focus or tap (mobile).
- Close on pointer leave, blur, Esc, an outside tap or a second tap on the same point.
- Line 1: "Week 48 · 23–29 Nov".
- Line 2: "412 units sold · +8%", the rounded change from the previous week.
- W43 has no previous week: show units only, omitting the separator and %.
- Calculate the change from the weekly sales data; never hard-code it.
- Format negative changes with a true minus sign (−3%), not a hyphen.

Weeks run Monday to Sunday. The expected changes only verify the calculation; they are not application data.

| Week | Date range   | Expected change |
| ---- | ------------ | --------------- |
| W43  | 19–25 Oct    | none            |
| W44  | 26 Oct–1 Nov | +18%            |
| W45  | 2–8 Nov      | +8%             |
| W46  | 9–15 Nov     | −3%             |
| W47  | 16–22 Nov    | +13%            |
| W48  | 23–29 Nov    | +8%             |

Only W48's date range is confirmed in Figma; W43–W47 are derived from consecutive weeks.

### Products

- Clicking a table row or tapping a list item opens the side panel.
- Filter control (segment): All / Low stock / Out of stock, visual only.

#### Product stock count styling

Verified from the exported desktop and mobile frames (docs/figma/01-desktop.png, 03-mobile.png).

| Status       | Desktop stock column                                      | Mobile product row                  |
| ------------ | --------------------------------------------------------- | ----------------------------------- |
| Out of stock | Red count "0" (text/danger)                               | No stock count                      |
| Low stock    | Orange count with warning icon, e.g. "⚠ 4" (text/warning) | Orange "4 in stock" (text/warning)  |
| In stock     | Count in normal text, e.g. "54" (text/primary)            | Grey "54 in stock" (text/secondary) |

- Token colours confirmed by sampling the exports.
- Derive the styling from the shared stock status function; don't duplicate the logic.
- Use semantic colour tokens and the Lucide warning icon (`TriangleAlert`, see "Icons" in plan.md).

### Microinteractions

Hover, focus and pressed states on rows, buttons and nav items; panel slides in and out;
chart tooltips; supplier dropdown opens and closes.

## Not needed

Backend/API, sign-in, other pages (Overview, Orders, Settings), real ordering, dark theme,
automated tests, older browsers (latest Chrome).

Filters and sorting need no working functionality. Still reproduce the visible controls
(filter tabs, sort icon) and their visual states as in Figma.

Search, notifications and the Revenue tab are not in any screen: leave them out of the UI.

## Decisions

- Mobile-first CSS; desktop breakpoint 1280px.
- 481–1279px: keep the mobile structure and use the extra width naturally. No separate tablet design and no 480px maximum content width.
- Shared components and data; separate desktop table and mobile product list.
- Native <dialog> for the restock panel.
- Custom SVG chart; React Three Fiber for the 3D viewer.

## Deliverables

Repo link + README (how to run, 1–2 paragraphs on process, choices, Claude Code use,
what I'd improve). Live demo optional. Send to s.pillai@ridder.com by Mon 21 Dec, afternoon.
