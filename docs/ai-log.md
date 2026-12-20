# AI log

Decisions and corrections from working with Claude Code, with independent reviews from Codex, per step. Input for the README.

This is a chronological record: an entry describes the code at that point, and later entries may change it. For the
current implementation, see `plan.md` (Decisions and Deviations) and the code.

## Setup

- Before coding, I ran the Modern Web Guidance skill so Claude Code started from current web platform recommendations. It was
  guidance, not a guarantee or a review tool; the later reviews, axe and Lighthouse checked the result.
- The Figma MCP hit the Starter plan limit, so I extracted the tokens manually into `docs/design-specs.md`.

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
- Review fix: `weekChange(201, 200)` returned 0% instead of +1% through a floating-point error, so it now multiplies before it
  divides. None of the supplied numbers were affected.

## Step 3 – icons, Button, Icon button, Badge, Thumbnail

- Compared all 32 icons with the Figma export pixel by pixel. The 1.75 stroke is absolute, so it is set once in CSS.
- The latest Lucide has different menu and smile icons, so the version is pinned to 0.525.0 instead of redrawing them.
- Built only the variants the three screens use, plus the disabled Button from the component reference. No ghost Button.
- Correction: measuring the components against the exports showed 18px icons in icon buttons (first built at 20px), a
  focus ring on the secondary button that was 2px too short, and the missing disabled state.
- Review fix: `Button` accepted a `className` and silently ignored it. It is now a type error, as in `IconButton`.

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

## Step 6, part A – 3D model

- No `drei`: the loader comes with three.js, and the shadow and ring are a few small shapes.
- Camera, lights and shadow were not guessed. A throwaway script fitted them to the eight supplied renders: 35° to the side, 18°
  up, 22° field of view. All eight angles match with the same camera, which also confirmed the rotation direction.
- The model file has three faults, corrected while loading: no normals, 12 of its 16 parts are inside out, and its colours are
  stored as sRGB where glTF expects linear values.
- The ring lies on the ground in the 3D scene. Figma has 48 evenly spaced dashes, so its dashes now match too (step 5 was slightly off).
- The fallback render and the canvas use the same framing, so the model replaces the image without a shift.
- Correction: the ring was visible twice while the model was loading.
- Verified in Chrome: no frames drawn while idle, no layout shift, and the fallback works when the model or the 3D code fails to
  load and when WebGL is missing. Ring and framing checked at 2x with a temporary build.

## Step 6, part B – rotate and zoom

- The angle and zoom live in refs, so dragging does not re-render React. State only holds whether a zoom limit is reached.
- The 280ms turn uses the browser's own animation clock with the motion tokens, so the easing is exact and reduced motion needs
  no extra code. The build rewrites `280ms` to `.28s`, so the token is read including its unit.
- Quick clicks on a rotate button add up: three clicks turn 135°.
- `touch-action: pan-y` alone would let two fingers scroll the page, so two-finger touches are blocked from scrolling.
- Decision: 2x is a true 2x (about 1.9x in Figma), and the model moves 10px down to the middle, as in Figma.
- Verified in Chrome with simulated mouse, wheel, trackpad, touch and keyboard input: limits, page scrolling at the limits,
  interrupted turns, pinch to drag, reduced motion, and no frames drawn while idle. Not tested on a real phone. (superseded: tested and fixed on an iPhone, see below)
- Correction: after removing the viewer at 2x and showing it again, the camera stayed at 2x while the buttons were at 1x. Found by
  testing the cleanup; the WebGL context, listeners and frames are released.
- Review fixes: a failed model download no longer also reports an unhandled error, the first touch movement past the 6px threshold
  now turns the model instead of being dropped, and the wheel also zooms while the pointer is over the viewer's buttons.
- Review fix: after a failed load, three buttons were `disabled` but also had `aria-disabled="false"`. That attribute is now only
  present while loading.

## Step 6b – production check

- Production URL: https://leomacode-little-lark-yecg-omega.vercel.app/
- Passed in headless Chrome at 1440 x 1024 and 393 wide: all files load with status 200 from the production domain, the deployed
  files are identical to a local build, and the viewer screenshots match the local ones pixel for pixel.
- Drag, buttons, wheel (desktop), pinch and swipe (simulated touch, mobile) work, and no frames are drawn while idle.
- The only console message is a deprecation warning for `THREE.Clock`, which React Three Fiber uses. Nothing was changed.
- Not tested on a real phone. (superseded: tested and fixed on an iPhone, see below)

## Step 7 – KPI cards

- Correction: the 412 and +8% are now fixed store totals. Step 2 planned to take them from the weekly sales, but the brief lists
  them with the other totals.
- Labels, values and notes share their rows with the card beside them (CSS subgrid), so the numbers stay aligned when only one
  label wraps.
- The cards are a description list, so screen readers connect each label with its number and note.
- Verified in Chrome: positions, icon and tint colours match the exports at 1440 and 393. No overflow from 320 to 1920, and rows
  keep equal heights at 320 with much longer text.

## Step 8 – products card: header and filters

- The filters are a labelled group of buttons, not tabs, because they do not switch panels. All is marked as pressed. All three
  use `aria-disabled`: they stay focusable and keep their interaction states, and screen readers announce them as unavailable.
- The references show only a selected and an unselected filter. Hover, pressed and focus follow the approved table in plan.md.
  The pressed colour equals the track colour, so pressing a filter only removes its hover background.
- Filters share the width equally on mobile and have no side padding there, so "Out of stock" still fits at 320.
- Correction: All first had a pointer cursor, although clicking it does nothing.
- Correction after review: All was first exposed as an enabled button, although it has no action. It now uses `aria-disabled` like
  the other two.
- Verified in Chrome at 320, 393, 480, 768, 1279, 1280 x 800, 1440 x 1024 and 1920 x 1200: no horizontal overflow, and the header
  matches the exports at 1440 and 393. The page fits 1440 x 1024 and scrolls 138px at 1280 x 800, as planned.

## Step 9 – desktop products table

- A real `<table>` with row headers. The product name is the button in each row, and its `::after` covers the whole row, so the row
  is clickable and screen readers hear one button per product.
- The focus ring is drawn just inside the row. Outside, it would cover the rows above and below and be cut off by the card.
- The table and card take `selected` and `onSelect` as props. Until step 11 the app passes an empty `onSelect`, so a click does nothing.
- Changed on request: prices are now numbers with one shared `formatPrice`. In step 2 they were display strings.
- Correction: the blue bar of a selected row was first drawn on the row itself, which the browser counted as an extra cell, so all
  columns shifted. Found in a screenshot of the selected state; it is now drawn in the first cell.
- Correction: the low-stock "4" was 1px too high, because the warning icon set the baseline.
- Verified in Chrome: all positions are within 1px of the export at 1440, and the selected row matches the side panel export. Clicks up to
  the row edges, Tab, Enter and Space work. No overflow from 320 to 1920, and the table is hidden at 1279 and shown at 1280.

## Step 10 – mobile products list

- A list with one button per product. The button holds the whole row, so no covering layer is needed as in the table. It uses the same
  props, data, `getStatus` and `formatPrice` as the table.
- Correction: the product details and the stock count were first 13px. Comparing text widths with the export showed they are 12px
  (Caption/Regular).
- Correction: rounding the last row for its focus ring bent its bottom border. The corners are now rounded only while it has focus.
- The blue bar of a selected item fills the full height, like the table. In the component export it stops 2px above the
  divider. Recorded as a deviation in plan.md.
- Verified in Chrome: rows are 91px and the card 398px, as in Figma, and positions are within about 1px of the export at 393. No
  overflow or wrapping from 320 to 1279, and the table replaces the list at 1280. Simulated taps up to the row edges, Tab, Enter
  and Space work, and a swipe that starts on a row scrolls without selecting it. Not tested on a real phone. (superseded: tested and fixed on an iPhone, see below)
- Selection was tested with a temporary `onSelect` outside the project; the app still passes an empty one until step 11.
- Review fix: the props type shared by the card, table and list is now called `ProductsProps` instead of `ProductsTableProps`.
- Accepted: the 12px text sits about 1px higher than in the export. Moving it only here would be a workaround.
- Review correction: the gap below the selected bar in the export was first logged as about 3px. Measuring the pixels showed 2px, plus
  the 1px divider. The full-height bar stays, because the table row in the same export has one too.

## Step 11 – restock panel

- One native `<dialog>` opened with `showModal()`, for both the table and the list. The browser handles the focus trap, Esc, the
  backdrop click (`closedby="any"`) and returning focus to the row. Only the case of a row hidden at the breakpoint needs custom code.
- The app keeps two states: the product and whether the panel is open. The product stays set after closing, so its data remains
  visible during the closing animation. The row highlight follows the open state and disappears as soon as closing starts.
- Both animations are CSS only (`@starting-style`, and discrete transitions of `display` and `overlay`). No state depends on an
  animation ending, and reduced motion is instant because the duration tokens are 0.
- The page behind is locked with `overflow: hidden` while the panel is open. `scrollbar-gutter: stable` keeps the scrollbar's space, set
  from JavaScript only when the page can scroll, because CSS alone cannot tell and would shift pages that already fit.
- `closedby` has no fallback, because the brief only asks for the latest Chrome.
- Initial focus is on the close button, the first focusable element. Step 12 moves it to the quantity input.
- Place reorder only closes the panel for now. Step 12 adds the form and validation.
- Measured from the export: header and body padding 20/24, footer 16/24, stat cards 12/16 with a gap of 4. All are existing tokens.
  The close icon uses `icon/secondary`, unlike the icon button default.
- Correction: at 320 the label "Sold, last 4 weeks" wraps, which moved its number below the one beside it. The cards now share their rows.
- Verified in Chrome: borders, cards and dividers match the export at 1440, and text is within about 2.5px. The 12px text is 1px higher, as
  accepted in step 10. All ways of closing work for all three products and return focus to the row, also by keyboard. A click inside or
  a drag from inside to outside does not close the panel. The page does not scroll by wheel, keys or simulated touch. No overflow from
  320 to 1440. Not tested on a real phone. (superseded: tested and fixed on an iPhone, see below)
- Review correction: `flex-direction: column` was only set under `[open]`, so header, body and footer jumped side by side during the
  closing animation. Checking the product data alone had missed this; measuring the layout on each frame showed it. It is now on the base rule.
- Review correction: the page was first held still with `overscroll-behavior`, but dragging a visible scrollbar still moved it (5 to 138
  at 1280 x 800). The page lock above replaces it.
- Review correction: `<header>` and `<footer>` in a dialog count as the page's own landmarks, so the panel uses plain `<div>` elements.
- Review correction: if the window crossed 1280 while the panel was open, the focus was lost on close. It now goes to the same product
  in the layout that is visible. Both layouts mark their product buttons with `data-sku` for this.
- Review correction: reopening within milliseconds of closing failed, because the late `close` event of the first dialog closed the
  second one. That event is now ignored when the panel is open again, and Esc and the backdrop already report through `cancel`.
- Review correction: the scrollbar space was first reserved by a media query, which shifted tall windows without a scrollbar by 15px.
- Review correction: resizing the window while the panel was open left the scrollbar space outdated (a 15px shift on close) and could leave
  the focused row outside the window. One resize listener, active only while the panel is open, now updates the space and keeps the row in view.

## Step 12 – restock form

- Quantity is `type="text"` with `inputMode="numeric"`, checked against `/^\d*[1-9]\d*$/`: digits only, at least 1, no maximum, also
  beyond Number's safe range. `type="number"` would accept `e`, decimals and scroll changes. (superseded by the maxLength entry below)
- The form resets during render when `open` turns true, also for the same product. The input has its new value before it takes focus,
  and the old values stay visible while the panel slides out. Focus moves to quantity right after `showModal()`.
- The error shows on submit and then follows each edit. An invalid submit keeps focus on quantity. The helper is the input's
  `aria-describedby` and a polite live region. Submitting the same invalid value again is not announced a second time, because the
  text does not change; accepted.
- Focus border is 2px inside the control, as in the references. In the Error variant the red border stays and the focus ring goes outside it.
- Select uses `appearance: base-select`; the truck and chevron sit on top of it in the same grid cell, so it looks the same without
  base-select. Figma has no open dropdown: its list uses existing tokens (`elevation-popover`, `radius-md`, hover/pressed rules) and keeps
  Chrome's checkmark for the selected option. Derived, not from Figma.
- Off-scale values: 16px select icons (measured), `3em` space for the "units" suffix, and a 1px icon inset so icons line up with the text
  inside the 1px border.
- Cursor fix: `cursor: default` for `[aria-disabled='true']` moved to `global.css`, replacing the copies in Sidebar and ProductsCard.
- Review correction: an extra `--space-6` gap above the first field put the whole form 4px lower than the export. A pixel scan of the 2x
  export against the app at DPR 2 found it; with the default `--space-5` every edge matches.
- Verified in headless Chrome: empty, `0`, `00`, `2.5`, `1e3`, `-1` and `" 5 "` are invalid; `1`, `36` and `007` close the panel; a
  32-digit number now shows the over-limit error (see the 999999 limit below). Values reset on reopen and on switching products
  (36, 32, 20). Esc first closes the open dropdown, then the panel. Mobile at 393: full-width panel, no overflow. Not tested with a
  screen reader or on a real phone.
- Leo's decision: validate on submit, then live. The error is derived from a `submitted` flag and the current value, so after the first
  submit it reappears when a corrected value becomes invalid again. `submitted` resets on every open; plan step 12 updated.
- Review correction: below about 370px the default supplier text ran under the chevron and was cut off. The customisable select puts
  its text in a flex item, so `text-overflow: ellipsis` never applied. The text now wraps between the icons and the control grows
  (56px at 320 and 360); from 393 up it stays one line at 36px, matching the exports. Block padding is `--space-2` minus the 1px border
  (7px, off-scale), so one line is still exactly 36px. Verified at 320, 360, 393, 480 and 1440; desktop edges unchanged in the pixel scan.
- Review fix: the quantity regex is now `/^0*[1-9]\d*$/`. Same accepted values, without backtracking on long invalid input.
- Accepted: at 320 the open dropdown is a little wider than the field (about x=20 to the screen edge, field 24–296). It stays on screen
  without horizontal scrolling. Figma has no design for the open state, so it is left as Chrome lays it out.
- During my manual check I noticed the supplier select text wasn't vertically centred. Cause: the customisable select
  (`appearance: base-select`) doesn't centre its text by itself, unlike the icons beside it. Claude Code fixed it with
  `display: flex; align-items: center` on the select inside the `@supports (appearance: base-select)` block.

### Step 12 – quantity input limit (Leo's own decision)

- Context: while testing, Leo found the quantity field accepted very long numbers (e.g. 99999999999). Negative and
  decimal input were already rejected by validation.
- Decision (Leo's): limit the input to 6 digits with `maxLength={6}` (max 999999). (`maxLength` superseded by validation, see the review correction below)
- Reason: Unrealistic for a reorder, and a guard for when the value is converted to a number (e.g. when sent to a backend). The brief
  defines no maximum, so this is a technical limit, not a business rule.
- Trade-off: a real maximum would come from the business (e.g. supplier limits); this is only a technical guard. Recorded in plan.md.
- Review correction: `maxLength={6}` silently cut overlong input, so pasting 12345678 became the valid quantity 123456. The input now
  keeps the full value and validation enforces the 999999 limit, so an overlong value blocks submit. Over the limit shows "Enter a number
  up to 999999." (Leo's choice of a separate message); other invalid input keeps "Enter a whole number of 1 or more." Leading zeros
  don't count towards the limit (`0000001` is 1). Recorded in plan.md.
- (Found during step 12; relates to the step 6 viewer.) Console warning "THREE.Clock … use THREE.Timer": our code never uses
  `THREE.Clock` or the frame clock (`useFrame` only takes `invalidate`). It comes from `@react-three/fiber` 9.8.2 creating a
  `THREE.Clock` in its store, which three 0.187 marks deprecated. Not patched or downgraded; recorded in plan.md under Known limitations.

### Step 13 – chart

- SVG drawn in CSS pixels at its measured size (ResizeObserver on the SVG, no viewBox), so text and strokes are never scaled. All
  insets live in CSS: `.plot` padding holds the y-label column (34 mobile, 40 desktop), 8 above the 450 line and 28 below the 250
  line; labels are drawn in that padding with `overflow: visible`. No JS viewport detection; the W/"· this week" parts are
  `desktop-only` tspans.
- Curve: the plan's measured Bézier (both control points halfway between weeks, at each point's own height). Every segment is
  monotone between its points, so it never overshoots. Average `Math.round(2073 / 6)` = 346, computed in the component.
- Measured from the 2x exports (off-scale, used directly): line 2.5, average 1.5 with dash 4/3, points r 2 / stroke 2, W48 point
  r 5 with a 2.5 surface halo (`paint-order: stroke`), legend line 16 x 3, legend dash 16 x 1.5 with `3 1.33` (estimate). The 350
  gridline sits under the area, the 250 axis on top, as in the export. Type: axis labels caption 12 tertiary, W48 caption-medium
  primary, legend small-medium secondary.
- First draw: `pathLength=1` + dash keyframes on the line, opacity fade on area and points (the points fade in together with the area while
  the line draws, a small addition). CSS animations run once on mount; resizing changes `d` but doesn't replay.
  Reduced motion: zero-duration tokens.
- Correction: subtitle had the 2px top margin copied from the best seller card; the export shows none (pixel scan: subtitle 2px low).
  Removed; header now 42, gridlines land on the export's rows.
- Correction: `.visually-hidden` on a `<table>` caused 49px horizontal overflow at 320 (tables ignore the 1px width). Wrapped the
  table in a hidden div.
- Verified in headless Chrome (Chrome extension unavailable): desktop 1440 x 1024 and mobile 393 pixel-compared with the exports,
  text and gridlines within 1px, under 1% differing pixels outside the tooltip; chart row 380 at 1280 x 800 and 1279/768/480/320
  without horizontal overflow; animation running at load, paused mid-draw screenshot shows left-to-right draw, none after resize,
  0s with emulated reduced motion; hidden table with 6 rows and caption. Not checked with a screen reader.
- Tighter gaps at 1280 x 800: saves at most 28 of 138 scrolling; kept Figma spacing (plan.md, Layout).
- Follow-up check: the best seller card's 2px subtitle margin is in the exports (subtitle text at 47.5 from the card top in both
  01-desktop.png and 03-mobile.png, 2px lower than the chart card's 45.5). It matches the app at 1440 x 1024 and 393, so it is
  intended and kept. The two cards differ in Figma.
- Leo approved keeping the Figma spacing at 1280 x 800 (plan.md, Layout).

### Step 14 – chart tooltips

- Each point gets a transparent native `<button>` over the SVG (24 hit area, 44 with `pointer: coarse`), with an
  accessible name such as "Week 46, 336 units sold, down 3%". The SVG stays `aria-hidden`; the hidden table remains.
  One `active` index in state. Mouse hover and keyboard focus open it, pointer leave and blur close it. A touch or pen
  press records whether that point was already open, so the click toggles it; mouse and keyboard clicks do nothing extra.
  While open, a document listener closes it on Esc and on a press outside the points.
- Position without measuring: `translate: clamp(-x, -50%, width - x - 100%) -100%`, where % is the tooltip's own
  width, keeps it centred and inside the plot. W48 uses the measured `calc(14.5px - 100%)`, on mobile too (plan.md).
  Bottom edge 15 above the point's centre.
- Measured from 01-desktop.png (2x): 141 x 52, padding 8/12 (`--space-2`/`--space-3`), radius 8 (`--radius-md`),
  colours #16161F / #8F8FA3 / white = bg/inverse, text/disabled, text/inverse. Correction during the step: line 1 is
  Caption/Regular 12/16, not Small/Regular (13px made W48 147 wide; the export's lines are both 116.5 wide). Line 2
  Small/Medium 13/18, 2px gap (`--space-0-5`).
- Inferred: active point takes the current-week style (filled, r 5, surface halo), the only active point in the
  reference. Tooltip fades in with `--duration-fast`/`--ease-enter` (derived); closing is instant. Content from
  `weeklySales` + shared `weekChange`.
- Verified in headless Chrome through DevTools: closed on load; hover opens and moves between points, leave closes;
  Tab order W43→W48 with each tooltip, Shift+Tab, Esc (focused and hover-only), refocus reopens, 2px focus ring; touch
  emulation at 393, 320 and 1000: tap opens each point, second tap closes, tap outside and on blank chart close;
  contents and signs for all six weeks (+18, +8, −3, +13, +8; W43 units only); 0s fade with reduced motion;
  no horizontal overflow. W48 at 1440: 138.8 x 52, right edge 14.5 past the point, line 2 glyph rows exact,
  line 1 1px higher, 2px narrower overall (Chrome's Lato vs Figma's).
- Limits: at 320 the open W48 tooltip covers the end of the subtitle; on mobile W47/W48 tooltips extend above the
  plot into the header (inside the card). Tooltip has `pointer-events: none`, so it can't be hovered (the content is
  in the point's name and the table). Not checked on a real touch device or with a screen reader.
- Review fixes: tooltip moved into the points wrapper, which closes on mouse `pointerleave`, so the mouse can move
  onto it (WCAG 1.4.13); with `(hover: hover)` it takes pointer events plus a 15px bridge over the gap, on touch taps
  pass through. Touch hit width `min(44px, 100% / 6)` = point spacing (320: 36.7, no overlap). Verified 1440/1280:
  point → gap → tooltip → back stays open, leaving both closes, Esc and click; 393/320: edge and through-tooltip taps.
  Accepted assumptions (Leo): mobile tooltip may cover the subtitle/header, inferred active-point style, fade-in
  with instant close.
- Second review: the hoverable-tooltip fix caused a hover regression at 1280 (the open W43 tooltip covered the W44
  point), caught by the independent review; fixed with `z-index: 2` on the hit areas. Also: pointer cancel clears the
  tap state, mouse leave falls back to the keyboard-focused point's tooltip, names include the date range.
- Esc now sets a `dismissed` ref, so mouse leave doesn't bring back the focused point's tooltip after Esc. Hover,
  focus or a tap clears it.
- Removed the focused-point fallback: it added state and caused two edge cases; simpler behaviour is more robust.
- Transient horizontal overflow while resizing (the chart is drawn at the old width for a frame until ResizeObserver
  updates it) fixed with `overflow-x: clip` on the chart card; focus rings, axis labels and tooltips unclipped at 1440,
  1280, 393 and 320, no `overflow-clip-margin` needed.
- S14-002: the z-index on the hit areas caused a stacking regression (points and tooltip over the sticky app bar),
  fixed with `isolation: isolate` on the chart canvas. S14-001: focus obscured by the sticky app bar (WCAG 2.4.11),
  fixed with `scroll-padding-top: var(--size-app-bar)` below 1280 (derived token, also the bar's height) and
  `scroll-margin-top: 67px` (tooltip 52 + gap 15) on the hit areas; Chromium scrolls partly hidden points without JS.
- Tooltip flips below the point when the app bar would cover it.
- S14-003 (review): the flip was measured only on opening, so it went stale on scroll, resize and across 1280. Now a
  layout effect rechecks it while a tooltip is open (scroll, resize, chart size); `open()` removed. This reverses the
  earlier "measure once" decision, at the reviewer's request. A one-off mouse failure in the previous round was a test
  artefact: after touch emulation headless Chrome keeps `(hover: hover)` false.
- S14-004: a flipped W43 tooltip ran past the card's bottom; a clamp in its vertical translate keeps it inside the
  card (gap 15 where there's room, W43 about 9).

### Responsive review polish

- Whole-page responsive review (320–1440): no overflow, layout switches cleanly at 1280, 138 of scrolling at
  1280 x 800. Fixed: below 1280 the chart card grows from 268 at 393 to 466 at 1279 (`clamp` on the viewport
  width), so the trend isn't flattened; the filter control is capped at its 393 width (327) (superseded by S15-R001) and left-aligned.
  `text-wrap: pretty` on KPI labels was reverted: at 393 it wrapped "At or below / reorder point", unlike the
  export. Accepted as is: the 320 wing tip passing under the zoom-out button, and equal KPI card heights per row.
  Verified 393 unchanged; tooltips, flip, clamp and focus scrolling at 393, 768, 1000 and 1279.
- S15-R001: the filter cap first applied at every width (327, its 393 width), so 394–480 no longer stretched to full width as
  the brief and designer note require. Now full width to 480 and capped from 481 at 414 (480 minus page padding, card border
  and header padding), left-aligned; recorded under Deviations. Measured in headless Chrome (15px classic scrollbar):
  control width 239 / 312 / 328 / 399 / 400 at 320 / 393 / 409 / 480 / 481 equals the header's content width; 414 at 768
  and 1279; desktop 1280 unaffected (230); no horizontal overflow.

### States and accessibility review

- Whole-page review (headless Chrome via puppeteer-core and axe-core in a scratch folder, not project dependencies;
  the Chrome extension wasn't connected). Lighthouse Accessibility 100 at 1440 and 393, axe 0 violations. States
  match components.png and the plan's mappings (primary pressed measured #1C46BC); Esc closes an open supplier list
  before the panel; reduced motion makes panel, scrim, chart draw, tooltip and 45° turn instant; CLS 0 on load and
  on panel open/close; all text and focus-ring contrast passes AA.
- Fixed: zoom buttons at 1x/2x used `disabled`, which dropped keyboard focus to the body. Now `aria-disabled`
  (zoomTo() already ignores the click at a limit) with the 40% style scoped to the zoom buttons, because the visual-only
  menu button also uses `aria-disabled` and must keep its look. Caught during verification: the 40% opacity also faded
  the focus ring on the focused button, so while focused only the icon is dimmed.
  Side effect: Zoom in is also dimmed during the short model load (it was `aria-disabled` there already).
- Fixed: mobile tap highlight off for buttons, links and selects; the Inventory link no longer jumps to the top or adds
  `#`; table and list row buttons have `aria-haspopup="dialog"`.
- Accepted (Leo): the press on an unselected visual-only filter is invisible (`bg/muted` on the `bg/muted` track, as in
  the plan's state table); no banner landmark on desktop (the app bar is mobile-only).
- Known limitations: rotate and zoom buttons show a hover colour while the model loads; the focus ring is 1.41:1 against
  the primary button's own fill (AAA 2.4.13 only; 3.68:1 against the page); on phones the quantity input's required
  initial focus may open the keyboard at once (superseded: tested and fixed on an iPhone, see below); no nav landmark on mobile (menu visual only); the Inventory link's focus
  ring is offset 1px (browser default for links); Lighthouse performance on the dev server isn't representative.
  Not verified: real screen reader, real touch devices, forced colours.
- S15-V001: viewer controls with `aria-disabled` (loading, zoom limits) no longer show hover or pressed backgrounds; the
  override sits in ModelViewer.module.css, so the visual-only menu button keeps its states. Verified loading, zoom out at 1x,
  zoom in at 2x (focus and full ring kept) and the menu at 393.
- S15-A001: while the model loads the status element reads "Loading 3D view…" (then "Drag to rotate"), and the rotate
  buttons share the zoom buttons' disabled look; the 40% style now covers every `aria-disabled` viewer button.
- S15-A002 not fixed, recorded under Known limitations: the tooltip logic is frozen, because each earlier tooltip fix
  added edge cases and the data stays available through the point's accessible name and the hidden table.
- S15-A002 fixed after all (reverses the freeze above): a mouse click, Enter or Space on a point only opens its tooltip,
  so it reopens after Esc while the point keeps focus; touch still toggles. Removed from Known limitations.
- S15-A003: `text/warning` (#B45309) stock counts fell to 4.35:1 on the pressed `bg/muted` row. New derived token
  `--color-bg-row-pressed` (50% `bg/hover` + 50% `bg/muted`, about #F2F2F7) for table rows and list items only; 50% is
  the darkest whole-percent sRGB mix that keeps 4.5:1 (51% and above round to the same #F2F2F7 but compute below 4.5 before
  rounding). `text/warning` unchanged; plan's state table updated. Measured in headless Chrome: 4.500:1 pressed at 1440
  (table count) and 393 ("4 in stock"), hover 4.658:1. Press vs hover is visible in a 2x screenshot but subtle (1.03:1).
- S15-A004: on model failure the viewer controls use `aria-disabled` (as while loading) instead of `disabled`.
  Forced GLB failure (aborted request and HTTP 404, dev and production build) preserves keyboard focus and shows the
  unavailable state. Chrome logs the expected model-loading error, which the error boundary catches. Normal operation
  produces no unexpected application errors. At 1440 and 393 (Zoom in or Rotate left focused): all four controls stay
  `aria-disabled`, Enter/Space do nothing.
- S15-A005: the desktop pressed style also matches `.row:has(.button:active)`, so Space on a row's button shows it;
  `:not([aria-current])` keeps the selected row's `bg/selected` (`:has()` would otherwise outrank it). Verified on all three
  rows with Space, and on a row with `aria-current` forced (Space and mouse press stay #EFF6FF). Mobile Space already worked.
- axe 0 violations at 1440 and 393, on normal load and with the failed viewer. Build and lint pass.
- S15-A003 revised (Leo): table rows and list items now press to the existing `bg/selected` (#EFF6FF); the derived
  `--color-bg-row-pressed` token is removed. Why: more contrast margin (`text/warning` 4.614:1 instead of 4.500:1), a
  clearly visible press, no new token. Measured in headless Chrome: 4.614:1 pressed at 1440 (table count) and 393
  ("4 in stock"); hover 4.658:1. Hover vs press differs by hue, not lightness (luminance ratio 1.01:1, the grey mix was
  1.035:1), and reads clearly in a 2x screenshot. A pressed row looks like a selected one without the blue bar.
  Re-checked: Space shows the press on all three desktop rows (A005); a row with `aria-current` stays #EFF6FF with its bar;
  forced GLB failure keeps focus at 1440 and 393 (A004); axe 0 violations at 1440 and 393, normal and failed viewer.
- Fallback render (`toy-biplane-000.png`, Leo: the LCP element) now has `fetchpriority="high"`. It never had `loading="lazy"`;
  only the 3D scene is lazy-loaded. Verified in the production build (headless Chrome, 1440): the rendered `<img>` carries
  `fetchpriority="high"` and no `loading` attribute. Build and lint pass. LCP not measured.
- Mobile Lighthouse (Leo): Performance 93, LCP 2.4 s on the fallback PNG, TBT 260 ms. The fallback is now a `<picture>`
  with lossless WebP at 240 and 480 (1x/2x of its 240px maximum in `.stage`, the same at 1440 and 393) and the PNG as
  fallback; width/height unchanged. Made with sharp in a scratchpad script, not a project dependency. 249 kB → 23/55 kB.
  Lossless, because q92 differed visibly in a pixel diff. Screenshots of the fallback (GLB blocked) before and after: 1440
  at DPR 2 mean difference 0.3/255; 393 at DPR 3 mean 0.5/255, slightly softer edges at 2x zoom because 480 is stretched
  to 720 device pixels. CLS unchanged (0 at 393, 0.0002 at 1440, as before). The viewer still loads ("Drag to rotate").
- TBT: IntersectionObserver rejected: at Lighthouse's mobile viewport (412 x 823) the viewer starts at 790, so it is
  visible on load and the observer would fire at once (320 x 568: 830, inside a 300px margin). Local Lighthouse put the
  `Scene` chunk at about 300 ms of long tasks. Leo's choice: the chunk now starts after the load event, when the browser is
  idle (`requestIdleCallback` with a 2 s timeout; `setTimeout` on iOS (WebKit), which has no requestIdleCallback). Fallback,
  "Loading 3D view…", failure state and focus unchanged. Verified in headless Chrome at 1440 and 393: the Scene request
  starts after `loadEventEnd` (e.g. 112 vs 49 ms); the viewer reaches "Drag to rotate" and Enter on Zoom in zooms; Zoom in
  focused during loading keeps focus; with the GLB blocked it shows "3D view unavailable", controls `aria-disabled`.
- Added the optional 720px lossless WebP for 3x screens (90 kB): 393 at DPR 3 now picks it, mean difference from the PNG
  0.18/255 (was 0.5 with the 480). Local mobile Lighthouse (`vite preview`, uncompressed, not comparable to Vercel):
  before deferring 84 / LCP 3.6 s / TBT 190 ms (one run); after 96 / 2.3 s / 100–130 ms (two runs), CLS 0.
- Production source maps on (`build.sourcemap: true`; the repo is public). Build emits `index-*.js.map` and `Scene-*.js.map`.
- iPhone bug (Leo, real device): focusing the quantity input on open made iOS auto-zoom (text under 16px), leaving
  the panel zoomed and cut off. Fix without blocking user zoom: quantity input and supplier select are 16px only inside
  `@supports (-webkit-touch-callout: none)` (iOS only; selector `.control > :is(.input, .select)` to beat the type class);
  14px everywhere else. Only `font-size` changes, so the 20px line height keeps the controls at 36px. Recorded under
  Deviations in plan.md. Checked in headless Chrome: computed 14px there (rule inactive); with the rule injected at 320
  and 393, the input stays 36px, a 6-digit value ends at 92px (suffix starts at 253/326), suffix unchanged, no horizontal
  overflow. The supplier text wraps at 393 too ("days" on line 2, 36 → 56px, icons centred); estimated one line from
  about 405px. Not yet re-tested on the iPhone.
- iPhone bug (Leo, real device): the quantity input's initial focus opened the keyboard, and scrolling in the panel jumped
  to the footer. On touch screens (`(hover: none) and (pointer: coarse)` via `matchMedia` when the panel opens) the heading
  (`tabindex="-1"`, also announces the product name) now takes the initial focus; elsewhere the quantity input keeps it as
  specified. Recorded under Deviations in plan.md. Checked in headless Chrome: 393 with touch emulation (media query matches)
  → focus on the heading, no focus ring; 1440 → quantity input. Both: Tab cycles Close → quantity → supplier → Cancel →
  Place reorder (plus Chrome's usual stop in the browser UI, the page stays inert), Esc closes, focus returns to the row
  that opened it. Not yet re-tested on the iPhone.
- iPhone bug (Leo, iOS (WebKit); screenshot): with the keyboard open, scrolling moved the page behind the
  full-width panel and the undimmed page showed below the footer. Fix, touch screens only (same `matchMedia` as the initial
  focus): the body is pinned with `position: fixed; top: -scrollY` while the panel is open, and unpinned and scrolled back
  (`behavior: 'instant'`) before `close()` returns the focus. Panel body `overscroll-behavior: contain`. Backdrop `100lvh`
  from the top, so a moving visible area never shows the page undimmed; the panel stays `inset: 0`, because `lvh` would
  put its footer under the browser toolbar on the iPhone. Not on desktop: pinning moves the sticky sidebar, visible beside the 440px panel.
  Initial focus on touch screens was already the heading (previous entry). Recorded under Deviations in plan.md.
  Checked in headless Chrome: 393 touch, scrolled to 729: pinned at -729px, the row stays at 744, a wheel scroll over the
  panel moves nothing, Esc restores 729 exactly and focuses the row. 1440: no body styles, scroll stays 138, focus on
  quantity, then back to the row. Chrome can't reproduce the iOS keyboard or toolbars: the fix itself is not verified there.
  Known trade-off: on an iPad at 1280 or wider (touch, desktop layout) the sticky sidebar jumps behind the scrim while open.
- iPhone follow-up (Leo, screenshot; no keyboard on open now): (1) the script-focused heading showed the blue ring. It is now
  `outline: none` for that heading only; real controls keep the ring. (2) A light-grey strip showed below the panel footer.
  Cause: the viewport meta had no `viewport-fit=cover`, so iOS kept the page out of the home-indicator area (painted in the
  page background) and `env(safe-area-inset-bottom)` was 0. Fix: `viewport-fit=cover`; the safe-area insets as body padding,
  so the page stays where it was, also in landscape; the full-width panel (`inset: 0`, kept, follows the visible area; `lvh`
  would hide the footer under the toolbar) pads its content by the side insets and its footer by the bottom inset, so the
  panel background runs to the bottom edge with the buttons above the home indicator. Recorded under Deviations in plan.md.
  Checked in headless Chrome with `Emulation.setSafeAreaInsetsOverride`: portrait 393 (bottom 34): body padding 0 0 34, panel
  0–852, footer padding 16/24/50; landscape 852 x 393 (sides 59, bottom 21): content clears the sides, footer 37 at the
  bottom; no insets and 1440: unchanged. Heading outline none; Tab to Close shows the 2px ring. Not verified on the iPhone.
- S15-T001 (WebGL context loss): `ContextLoss` inside the canvas listens for `webglcontextlost` (calls `preventDefault()`,
  needed for a restore, and sets the viewer to `failed`: fallback image, "3D view unavailable", controls `aria-disabled`) and
  `webglcontextrestored` (`invalidate()`; the shadow's `onAfterRender` then sets `ready` after the first drawn frame).
  Listeners removed on cleanup; the startup error boundary is unchanged. Zoom, rotate, drag and wheel now act only while the
  status is `ready`; before, they only checked that a scene existed, which it still does while the context is lost.
  Reproduced with `WEBGL_lose_context` in headless Chrome at 1440 and 393: lost → unavailable state, image visible, all four
  controls `aria-disabled`, clicks and a drag change nothing; restored → "Drag to rotate", same angle and 1x zoom (canvas
  differs only on anti-aliased edges, 0.4% of channels at 1440, none at 393), zoom works again; no page errors.
- S15-T002 (row off screen after closing): the touch scroll lock stays. After unpinning, restoring scrollY and the focus,
  the visible row is scrolled into view (`block: 'nearest'`) only if it is outside the viewport. Reproduced on master in a
  scratch build: 393 x 852 → 852 x 393 with the panel open, Esc: the focused row at 846–937 in a 393-high viewport. Fixed:
  302–393, in view, also with reduced motion; 852 x 393 → 393 in view; no rotation at 393 and 1440: page doesn't move.
  Re-ran the earlier iOS checks (initial focus, body pin and restore, safe-area insets, 16px fields): unchanged.
- S15-T001 follow-up (canvas over the fallback): after a context loss the canvas could keep showing over the fallback image.
  While the status is `failed` the scene layer now gets `.unavailable`: `opacity: 0` (not `visibility`, so the canvas keeps
  being composited and the first restored frame shows at once) and `pointer-events: none` on the layer and its descendants,
  because React Three Fiber sets `pointer-events: auto` inline on its own wrapper (the first try missed it: the canvas was
  still the hit target). The canvas stays mounted; the recovery logic is unchanged. Checked in headless Chrome at 1440 x 1024
  and 393 x 852 with `WEBGL_lose_context`, recording both opacities on every animation frame: ready 1/0 → lost 0/1 (image
  visible, "3D view unavailable", four controls `aria-disabled`, hit target the image layer) → restored 1/0 ("Drag to rotate",
  same angle). One swap each way, no frame with both or neither shown; no page errors. Build and lint pass.
