# AI log

Decisions and corrections from working with Claude Code, per step. Input for the README.

## Step 1 – tokens, fonts, global styles

- Generated `tokens.css` from the tables in `design-specs.md` with a throwaway script instead of typing it over, then
  compared the computed values in Chrome with the same tables.
- Type styles are complete classes (`.text-heading-page`), because `Metric/Large` and `Overline` need more than the
  `font` shorthand.
- Reduced motion sets the duration tokens to 0ms, so components need no media query of their own.
- Pressed primary button: no darker blue exists, so it is 85% `bg/accent-hover` + 15% `text/primary`. Derived, not from Figma.

## Step 2 – data and shared functions

- "Units sold this week" and its change come from the weekly sales, so the summary card and the chart cannot disagree.
  The other store totals are hard-coded and are never calculated from the three products.
- Prices are display strings, because nothing calculates with them.

## Step 3 – icons, Button, Icon button, Badge, Thumbnail

- Compared all 32 icons with the Figma export pixel by pixel. The 1.75 stroke is absolute, so it is set once in CSS.
- The latest Lucide has different menu and smile icons, so the version is pinned to 0.525.0 instead of redrawing them.
- Built only the variants the three screens use, plus the disabled Button from the component reference. No ghost Button.
- Correction: measuring the components against the exports showed 18px icons in icon buttons (first built at 20px), a
  focus ring on the secondary button that was 2px too short, and the missing disabled state.

## Step 4 – sidebar, app bar, page header

- The sidebar and app bar are both rendered and switched with CSS, so no JavaScript checks the screen width.
- Assumed that the "7" beside Inventory is the number of low-stock products. Screen readers hear "7 low stock".
- Correction: comparing with the export showed the subtitle is 13px (first built at 14px) and the navigation was 2px too high.
- Review fixes: a scrolling main area was tried, but Page Down did nothing until it had focus, so the document scrolls with a
  sticky sidebar (approved deviation). The menu button and the nav items without a page are now marked as disabled for screen
  readers but stay focusable, and those nav items no longer have a link destination.
- Verified in Chrome: no horizontal overflow from 320 to 1440px, layout switch at 1280, tab order and focus rings. With
  placeholder rows at the planned heights, the page is exactly 1024 high.

## Step 5 – best seller card

- The dashed ring is not part of the render or the 3D model, so it is drawn as an inline SVG and measured from the export.
- The render is 240px on both screens. In the 380px chart row (1280 x 800) the render and ring shrink to 200px, so the wheels
  stay clear of the "Drag to rotate" label.
- The chart row height follows the window height between 380 and 466 in CSS, without JavaScript.
- Until step 6 the viewer buttons look enabled but are marked as disabled for screen readers. Zoom-out is really disabled at 1x.
- Correction: a pixel comparison showed the ring was almost 1px too large on each side.
- Correction: the invisible strip between the rotate buttons would have blocked dragging the 3D model. Found by putting a
  test canvas in the viewer; the card kept its size and the controls stayed on top.
- Verified in Chrome at 320, 393, 480, 768, 1279, 1280 x 800, 1440 x 1024 and 1920 x 1200: no horizontal overflow.
