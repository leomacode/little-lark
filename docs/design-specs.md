# Little Lark – Design Specifications

**Source:** Figma Variables (collections Color, Dimension, Motion and Primitives), Foundations page, Effect styles and Screens page.

**Mode:** Light
**Extracted:** 16 December 2026
**Status:** Complete — ready for implementation.

## 1. Implementation rules

- `src/styles/tokens.css` is the single source of truth for design tokens.
- Preserve the token names and values documented below.
- Define primitive colours as CSS custom properties. Semantic colour tokens reference these primitives using `var()`.
- Components must use semantic colour tokens, never primitive colours directly.
- Do not hard-code design-system colour values in component styles, including SVG charts.
- Reuse spacing, radius, typography, elevation and motion tokens wherever applicable.
- Component-specific dimensions that are not design tokens may use verified Figma measurements directly. Do not invent additional global tokens unnecessarily.
- Use plain CSS and CSS Modules. No CSS preprocessor.
- Use the exported Figma screen and component references for layout, proportions and visual states.
- Follow `docs/brief.md` for functional requirements and `docs/plan.md` for approved implementation decisions.
- If a required specification is missing or conflicting, ask before guessing.

### CSS naming convention

| Category         | Convention                              | Example            |
| ---------------- | --------------------------------------- | ------------------ |
| Primitive colour | Replace `/` with `-`                    | `--gray-50`        |
| Semantic colour  | Prefix `--color-`, replace `/` with `-` | `--color-bg-page`  |
| Spacing          | `--space-*`                             | `--space-4`        |
| Radius           | `--radius-*`                            | `--radius-lg`      |
| Size             | `--size-*`                              | `--size-control`   |
| Duration         | `--duration-*`                          | `--duration-fast`  |
| Easing           | `--ease-*`                              | `--ease-enter`     |
| Elevation        | `--elevation-*`                         | `--elevation-card` |

Semantic colour example: `--color-bg-page: var(--gray-50);`

Exceptions: `bg/scrim` and `effect/shadow` are direct RGBA values.

## 2. Primitive colours (29)

Source: Figma collection `Primitives`.

Define these in `tokens.css`. They are the foundation of the semantic colour system and must not be referenced directly by components.

| Primitive | Value   |
| --------- | ------- |
| gray/0    | #FFFFFF |
| gray/25   | #FBFBFD |
| gray/50   | #F6F6FA |
| gray/100  | #EEEEF4 |
| gray/200  | #E2E2EB |
| gray/300  | #CBCBD8 |
| gray/400  | #8F8FA3 |
| gray/500  | #686880 |
| gray/600  | #4C4C62 |
| gray/700  | #36364A |
| gray/900  | #16161F |
| blue/50   | #EFF6FF |
| blue/100  | #DBEAFE |
| blue/200  | #BFDBFE |
| blue/500  | #3B82F6 |
| blue/600  | #2563EB |
| blue/700  | #1D4ED8 |
| teal/100  | #CCFBF1 |
| teal/700  | #0F766E |
| green/50  | #ECFDF3 |
| green/600 | #16A34A |
| green/700 | #15803D |
| amber/50  | #FFF7E6 |
| amber/500 | #F59E0B |
| amber/700 | #B45309 |
| red/50    | #FEF2F2 |
| red/600   | #DC2626 |
| red/700   | #B91C1C |
| sun/300   | #FFD54A |

## 3. Semantic colours (49)

Source: Figma collection `Color`, mode `Light`.

The resolved values are provided for verification. CSS declarations must reference the corresponding primitive, except for direct RGBA tokens.

### Background (16)

| Token             | Primitive | Resolved value         |
| ----------------- | --------- | ---------------------- |
| bg/page           | gray/50   | #F6F6FA                |
| bg/surface        | gray/0    | #FFFFFF                |
| bg/subtle         | gray/25   | #FBFBFD                |
| bg/muted          | gray/100  | #EEEEF4                |
| bg/hover          | gray/50   | #F6F6FA                |
| bg/selected       | blue/50   | #EFF6FF                |
| bg/accent         | blue/600  | #2563EB                |
| bg/accent-hover   | blue/700  | #1D4ED8                |
| bg/accent-subtle  | blue/50   | #EFF6FF                |
| bg/info-subtle    | teal/100  | #CCFBF1                |
| bg/success-subtle | green/50  | #ECFDF3                |
| bg/warning-subtle | amber/50  | #FFF7E6                |
| bg/danger-subtle  | red/50    | #FEF2F2                |
| bg/inverse        | gray/900  | #16161F                |
| bg/scrim          | Direct    | rgba(22, 22, 31, 0.32) |
| bg/highlight      | sun/300   | #FFD54A                |

### Text (11)

| Token          | Primitive | Resolved value |
| -------------- | --------- | -------------- |
| text/primary   | gray/900  | #16161F        |
| text/secondary | gray/600  | #4C4C62        |
| text/tertiary  | gray/500  | #686880        |
| text/disabled  | gray/400  | #8F8FA3        |
| text/on-accent | gray/0    | #FFFFFF        |
| text/inverse   | gray/0    | #FFFFFF        |
| text/accent    | blue/700  | #1D4ED8        |
| text/info      | teal/700  | #0F766E        |
| text/success   | green/700 | #15803D        |
| text/warning   | amber/700 | #B45309        |
| text/danger    | red/700   | #B91C1C        |

### Icon (7)

| Token             | Primitive | Resolved value |
| ----------------- | --------- | -------------- |
| icon/primary      | gray/700  | #36364A        |
| icon/secondary    | gray/500  | #686880        |
| icon/accent       | blue/600  | #2563EB        |
| icon/on-accent    | gray/0    | #FFFFFF        |
| icon/warning      | amber/700 | #B45309        |
| icon/danger       | red/700   | #B91C1C        |
| icon/on-highlight | gray/900  | #16161F        |

### Border (6)

| Token          | Primitive | Resolved value |
| -------------- | --------- | -------------- |
| border/default | gray/200  | #E2E2EB        |
| border/strong  | gray/300  | #CBCBD8        |
| border/control | gray/400  | #8F8FA3        |
| border/focus   | blue/500  | #3B82F6        |
| border/accent  | blue/600  | #2563EB        |
| border/danger  | red/600   | #DC2626        |

### Chart (5)

| Token         | Primitive | Resolved value |
| ------------- | --------- | -------------- |
| chart/line    | blue/600  | #2563EB        |
| chart/area    | blue/50   | #EFF6FF        |
| chart/average | gray/500  | #686880        |
| chart/grid    | gray/100  | #EEEEF4        |
| chart/axis    | gray/200  | #E2E2EB        |

### Status (3)

| Token          | Primitive | Resolved value |
| -------------- | --------- | -------------- |
| status/success | green/600 | #16A34A        |
| status/warning | amber/500 | #F59E0B        |
| status/danger  | red/600   | #DC2626        |

### Effect (1)

| Token         | Primitive | Resolved value         |
| ------------- | --------- | ---------------------- |
| effect/shadow | Direct    | rgba(22, 22, 31, 0.08) |

## 4. Typography

Source: Foundations page.

### Font families

| Family           | Weights  | Usage                                   |
| ---------------- | -------- | --------------------------------------- |
| Playfair Display | 600      | Headings                                |
| Lato             | 400, 700 | Body text, metrics, labels and controls |

- Self-host WOFF2 fonts using the approved Fontsource packages.
- Load only the required weights and character subsets.
- No external font requests.
- Provide appropriate serif and sans-serif fallback fonts.
- Define shared typography styles once using CSS custom properties and/or shared CSS classes.
- Do not duplicate typography definitions across components.

### Text styles

| Figma style     | Font             | Weight | Size | Line height | Letter spacing |
| --------------- | ---------------- | ------ | ---- | ----------- | -------------- |
| Heading/Page    | Playfair Display | 600    | 24px | 32px        | 0              |
| Heading/Panel   | Playfair Display | 600    | 18px | 26px        | 0              |
| Heading/Card    | Playfair Display | 600    | 16px | 24px        | 0              |
| Metric/Large    | Lato             | 700    | 28px | 36px        | -0.01em        |
| Body/Regular    | Lato             | 400    | 14px | 20px        | 0              |
| Body/Medium     | Lato             | 700    | 14px | 20px        | 0              |
| Small/Regular   | Lato             | 400    | 13px | 18px        | 0              |
| Small/Medium    | Lato             | 700    | 13px | 18px        | 0              |
| Caption/Regular | Lato             | 400    | 12px | 16px        | 0              |
| Caption/Medium  | Lato             | 700    | 12px | 16px        | 0              |
| Overline        | Lato             | 700    | 11px | 16px        | 0.06em         |

**Notes:**

- All Figma `Medium` styles use Lato Bold (700), not weight 500.
- `Metric/Large` letter spacing is -1%.
- `Overline` letter spacing is 6%, with uppercase text transformation.
- Preserve the specified font weights, sizes, line heights and letter spacing.
- Choose semantic HTML heading levels independently of visual typography styles.

## 5. Dimensions

Source: Figma collection `Dimension` and Foundations page.

### Spacing (9)

The spacing system uses a 4px base unit, with additional 2px and 6px values.

| CSS token   | Value |
| ----------- | ----- |
| --space-0-5 | 2px   |
| --space-1   | 4px   |
| --space-1-5 | 6px   |
| --space-2   | 8px   |
| --space-3   | 12px  |
| --space-4   | 16px  |
| --space-5   | 20px  |
| --space-6   | 24px  |
| --space-8   | 32px  |

`space/0-5` and `space/1-5` exist in Variables but are not illustrated on the Foundations page. There is no `space/7`.

### Radius (5)

| CSS token     | Value |
| ------------- | ----- |
| --radius-sm   | 6px   |
| --radius-md   | 8px   |
| --radius-lg   | 12px  |
| --radius-xl   | 16px  |
| --radius-full | 999px |

### Size (4)

| CSS token      | Value | Usage                    |
| -------------- | ----- | ------------------------ |
| --size-control | 36px  | Standard control height  |
| --size-row     | 52px  | Desktop table row height |
| --size-sidebar | 232px | Desktop sidebar width    |
| --size-panel   | 440px | Desktop side panel width |

These are design-system dimensions, not universal fixed dimensions. Follow the approved responsive layout and component references.

## 6. Motion

Source: Figma collection `Motion` and Foundations page.

### Duration

| CSS token       | Value | Figma usage                                   |
| --------------- | ----- | --------------------------------------------- |
| --duration-fast | 120ms | Hover, press, focus and colour changes        |
| --duration-base | 200ms | Side panel and scrim enter, segmented control |
| --duration-slow | 280ms | Chart first draw                              |

The Foundations page refers to chart bars. The actual dashboard uses a line/area chart.

### Easing

| CSS token    | Value                      | Figma name |
| ------------ | -------------------------- | ---------- |
| --ease-enter | cubic-bezier(0.2, 0, 0, 1) | Easing in  |
| --ease-exit  | cubic-bezier(0.4, 0, 1, 1) | Easing out |

Both easing functions apply to all three motion durations.

### Implementation decisions

- Use `--duration-fast` for interactive colour and state transitions.
- Use `--duration-base` for panel and scrim opening and closing.
- Use `--duration-slow` for chart entrance and 45° 3D rotation button transitions.
- Use `--ease-enter` for elements appearing or moving into place.
- Use `--ease-exit` for elements leaving.
- Direct drag and pinch interactions should respond immediately to user input.
- Do not use automatic 3D rotation.
- Transition only the required properties; avoid `transition: all`.

### Reduced motion

Respect `prefers-reduced-motion: reduce` in both CSS and JavaScript.

- Remove non-essential CSS transitions and animations.
- Make JavaScript-driven transitions, including 3D rotation button animations, instant.
- Preserve all interaction functionality.
- Do not make component state changes depend on an animation completing.

## 7. Elevation

Source: Figma Effect styles, verified from the Foundations page.

Each elevation style consists of two drop shadows. All six shadows use `effect/shadow`: rgba(22, 22, 31, 0.08).

Shadow values are ordered as X offset, Y offset, blur and spread.

| Style             | Usage                    | Shadow 1        | Shadow 2          |
| ----------------- | ------------------------ | --------------- | ----------------- |
| Elevation/Card    | Cards                    | 0 1px 3px 0     | 0 1px 2px 0       |
| Elevation/Popover | Tooltips, dropdown menus | 0 2px 6px -2px  | 0 8px 24px -6px   |
| Elevation/Panel   | Side panel               | 0 4px 12px -4px | 0 16px 48px -12px |

### CSS custom properties

Define the following declarations inside `:root` in `tokens.css`.

```css
--elevation-card:
  0 1px 3px 0 var(--color-effect-shadow), 0 1px 2px 0 var(--color-effect-shadow);

--elevation-popover:
  0 2px 6px -2px var(--color-effect-shadow),
  0 8px 24px -6px var(--color-effect-shadow);

--elevation-panel:
  0 4px 12px -4px var(--color-effect-shadow),
  0 16px 48px -12px var(--color-effect-shadow);
```

Apply these using `box-shadow: var(--elevation-card)` or the corresponding elevation token.

The Foundations elevation samples use `bg/surface` and a 12px corner radius (`radius/lg`). Follow individual component references for their actual corner radii.

## 8. Component state mappings

These mappings are derived conventions, not extracted Figma values. When an exported component reference shows a different token or colour, the reference wins.

Use the following semantic token mappings together with the exported component references.

| State or element                      | Token             |
| ------------------------------------- | ----------------- |
| Default surface                       | bg/surface        |
| Default border                        | border/default    |
| Control border                        | border/control    |
| Hover background                      | bg/hover          |
| Primary button background             | bg/accent         |
| Primary button hover                  | bg/accent-hover   |
| Primary button text                   | text/on-accent    |
| Primary button icon                   | icon/on-accent    |
| Keyboard focus ring                   | border/focus      |
| Selected row or navigation background | bg/selected       |
| Selected left indicator               | border/accent     |
| Disabled text                         | text/disabled     |
| Error border                          | border/danger     |
| Error text                            | text/danger       |
| Tooltip background                    | bg/inverse        |
| Tooltip first line (samples gray/400) | text/disabled     |
| Tooltip second line                   | text/inverse      |
| Logo background                       | bg/highlight      |
| Logo icon                             | icon/on-highlight |

### Status badges

| Status       | Indicator      | Text         | Background        |
| ------------ | -------------- | ------------ | ----------------- |
| In stock     | status/success | text/success | bg/success-subtle |
| Low stock    | status/warning | text/warning | bg/warning-subtle |
| Out of stock | status/danger  | text/danger  | bg/danger-subtle  |

Derive product statuses using the shared stock-status function defined in the implementation plan. Do not duplicate stock-status logic in individual components.

### State implementation notes

- `bg/hover` and `bg/page` intentionally resolve to the same colour. Hover is visible on white surfaces but not on the page background.
- Preserve the selected-state background and left indicator where shown in Figma.
- Pressed states have no dedicated Figma token. Follow the approved decision in `docs/plan.md` and derive them from the appropriate hover colour.
- Use visible keyboard focus states.
- Do not rely on colour alone to communicate stock status or validation errors.
- Match the component references rather than inventing additional variants.

## 9. Side panel scrim

Source: Screens → 02 Product clicked → Side panel open → `Scrim (click to close)`.

### Verified Figma properties

| Property             | Value                  |
| -------------------- | ---------------------- |
| Fill                 | bg/scrim               |
| Resolved fill        | rgba(22, 22, 31, 0.32) |
| Layer opacity        | 100%                   |
| Position             | X: 0, Y: 0             |
| Reference dimensions | 1440 × 1024px          |
| Corner radius        | 0px                    |

The scrim covers the entire dashboard frame, including the sidebar. The side panel sits above it.

### Implementation

- Use the native `dialog::backdrop` pseudo-element.
- Cover the entire viewport at all supported screen sizes.
- Use `--color-bg-scrim` as the background colour.
- Do not apply an additional 32% opacity. The colour token already includes alpha.
- Animate opacity from 0 to 1 on opening and from 1 to 0 on closing.
- Use `--duration-base` and the corresponding easing token.
- Clicking the backdrop closes the side panel.
- Respect reduced-motion preferences.

The reference dimensions describe the Figma frame, not fixed CSS dimensions.

## 10. Implementation verification

Before completing the design-system implementation, verify that:

- All 29 primitive colours and 49 semantic colour tokens are defined.
- All semantic colour aliases resolve correctly.
- All 11 typography styles use the correct fonts, weights, sizes, line heights and letter spacing.
- All 9 spacing, 5 radius and 4 size tokens are defined.
- All 3 durations and 2 easing functions are defined.
- All 3 elevation tokens contain both drop shadows.
- Fonts are self-hosted and loaded successfully.
- Components reference semantic tokens rather than primitive colours or hard-coded design-system values.
- No additional design-system dependencies or unapproved tokens have been introduced.
- Build and lint pass.

All required design-system values have been extracted. Component-specific measurements and visual details remain governed by the exported Figma references.
