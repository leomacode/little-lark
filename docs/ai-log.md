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
