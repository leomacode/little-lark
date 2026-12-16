# Little Lark – Frontend Assignment

## Source of truth

- Figma file: https://www.figma.com/design/T4VtPva9v2Lcjm2czgZTnh/Children-s-Store-Inventory-%E2%80%93-FE-Assignment--Copy-?node-id=1-2.
- Assignment requirements: docs/brief.md. Approved plan: docs/plan.md.
- Use docs/design-specs.md and the exports in docs/figma/ as the design references.
- Don't call Figma MCP or open Figma in Chrome unless I explicitly allow it.
- Ask me for missing values instead of estimating them from screenshots.
- Use the exact design tokens, typography, spacing, assets and component states from Figma.
- Treat MCP-generated code as a design reference, not production-ready code. Adapt it to our stack and existing components.
- If requirements are unclear, conflicting or unavailable through MCP, ask me instead of guessing.
- Reuse supplied and previously exported assets. Do not replace them with approximations, generated images or substitute icons.

## Stack

- Vite, React, strict TypeScript and CSS Modules; CSS custom properties for design tokens.
- React Three Fiber + drei for the 3D viewer. Hand-built SVG chart.
- Own UI components only; no UI library. Ask before adding any dependency.

## Scope

- One page: desktop dashboard, restock side panel and mobile layout below 1280px.
- No backend, authentication, working filters, sorting, search, additional pages, dark theme or automated test suite.
- Summary cards are hard-coded store totals, NOT calculated from the three products.
- Derive product statuses from stock using one shared function.
- Do not introduce features outside the assignment.

## Responsive development

- Mobile-first CSS with min-width media queries; 1280px is the desktop breakpoint.
- Inspect both desktop and mobile Figma references before implementing a responsive component.
- Build and verify both layouts of each component before moving to the next.
- Prefer fluid Grid and Flexbox layouts. Avoid unnecessary fixed dimensions and absolute positioning.
- Desktop table and mobile list are separate presentational components sharing the same data and logic.
- Avoid JavaScript viewport detection when CSS can handle the layout.
- Match Figma at 393px, 1280 x 800 and 1440 x 1024. Fluid from 320px to 480px, no horizontal overflow at intermediate widths.
- Follow the approved intermediate-width strategy. Do not invent additional tablet designs.

## Code quality

- Keep the architecture simple and appropriate for a small application.
- Strict TypeScript without unnecessary any or type assertions.
- Keep state local unless it genuinely needs to be shared. Derive values instead of duplicating state.
- Reuse existing components, tokens and shared logic.
- Keep design tokens in src/styles/tokens.css as the single source of truth. Never duplicate token values in component styles.
- Avoid premature abstractions, unnecessary memoisation and global state management.
- Prefer readable code over clever code. Comment non-obvious decisions only.

## Accessibility and interactions

- Semantic HTML and native interactive elements; accessible names for icon-only controls.
- Visible focus, keyboard navigation and the interaction states specified in Figma.
- Native <dialog> for the restock panel, with focus management and restoration.
- Panel closes with the close button, Cancel, Esc and backdrop.
- Respect prefers-reduced-motion in CSS and JavaScript-driven animations.
- Verify touch interactions for mobile components.

## Workflow

- Inspect the full design for context, but implement one component or bounded task at a time.
- Explain the approach before significant architectural changes.
- Reuse previously retrieved and verified Figma specs. Avoid redundant MCP calls.
- Do not modify unrelated files or refactor working components without approval.
- Run npm run build and npm run lint after each completed task.
- Use browser screenshots for visual comparison when available. Do not create an automated test suite.
- Do not commit or push unless I explicitly ask.

## Task completion

At the end of each task, report briefly:

1. What was implemented.
2. Files changed.
3. Build and lint results.
4. Assumptions, limitations or deviations from Figma.
5. What I should manually verify.

Stop after the requested task. Wait for my review before starting the next one.
