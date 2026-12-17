# AI log

Decisions and corrections from working with Claude Code, per step. Input for the README.

## Step 1 – tokens, fonts, global styles

- Generated `tokens.css` from the tables in `design-specs.md` with a throwaway script instead of typing it over, then
  compared the computed values in Chrome with the same tables.
- Type styles are complete classes (`.text-heading-page`), because `Metric/Large` and `Overline` need more than the
  `font` shorthand.
- Reduced motion sets the duration tokens to 0ms, so components need no media query of their own.
- Pressed primary button: no darker blue exists, so it is 85% `bg/accent-hover` + 15% `text/primary`. Derived, not from Figma.
