# Little Lark – Frontend Assignment

## Source of truth

- Figma file (reference only): https://www.figma.com/design/T4VtPva9v2Lcjm2czgZTnh/Children-s-Store-Inventory-%E2%80%93-FE-Assignment--Copy-?node-id=1-2
- Assignment requirements: docs/brief.md. Approved plan: docs/plan.md.
- Design references: docs/design-specs.md (tokens) and docs/figma/ (screen, component and designer-note exports).
- Don't call Figma MCP or open Figma in Chrome unless I explicitly allow it.
- Use the exact tokens, typography, spacing, assets and component states from these references.
- Do not invent design tokens or undocumented requirements. Use the exported references for
  visual comparison and layout refinement. Ask me when a missing specification materially affects
  fidelity or behaviour, or when references conflict.
- Reuse supplied and previously exported assets. Do not replace them with approximations or generated images.

## Stack

- Vite, React, strict TypeScript and CSS Modules; CSS custom properties for design tokens.
- React Three Fiber and Three.js for the 3D viewer. The built-in GLTFLoader and custom scene geometry cover the
  requirements without drei. Hand-built SVG chart.
- lucide-react for standard icons: reference size 20px, stroke 1.75 (stroke setting decided in docs/plan.md).
  Verify rendered appearance and component-specific sizes against the exports.
  Custom graphics: recreate only those approved in docs/plan.md, matched to the exports. Ask about any other unmatched icon.
- Own UI components only; no UI library.
- Approved dependencies: three, @react-three/fiber, @react-three/drei, @types/three,
  @fontsource/playfair-display, @fontsource/lato, lucide-react. Ask before adding anything else.

## Scope

- One page: desktop dashboard, restock side panel and mobile layout below 1280px.
- No backend, authentication, working filters, sorting, search, additional pages, dark theme or automated test suite.
- Summary cards are hard-coded store totals, NOT calculated from the three products.
- Derive product statuses from stock using one shared function.
- Do not introduce features outside the assignment.

## Responsive development

- Mobile-first CSS with min-width media queries; 1280px is the desktop breakpoint.
- Check both the desktop and mobile references before implementing a responsive component,
  and build and verify both layouts before moving on.
- Prefer fluid Grid and Flexbox layouts. Avoid unnecessary fixed dimensions and absolute positioning.
- Desktop table and mobile list are separate presentational components sharing the same data and logic.
- Avoid JavaScript viewport detection when CSS can handle the layout.
- Match the references at 393px, 1280 x 800 and 1440 x 1024. Fluid from 320px to 480px, no horizontal overflow at intermediate widths.
- Follow the approved intermediate-width strategy. Do not invent additional tablet designs.

## Code quality

- Keep the architecture simple and appropriate for a small application.
- Strict TypeScript without unnecessary any or type assertions.
- Keep state local unless it genuinely needs to be shared. Derive values instead of duplicating state.
- Keep design tokens in src/styles/tokens.css as the single source of truth. Never duplicate token values in component styles.
- Avoid premature abstractions, unnecessary memoisation and global state management.
- Prefer readable code over clever code. Comment non-obvious decisions only.

## Accessibility and interactions

- Semantic HTML and native interactive elements; accessible names for icon-only controls.
- Visible focus, keyboard navigation and the interaction states shown in the component references.
- Native <dialog> for the restock panel, with focus management and restoration.
- Panel closes with the close button, Cancel, Esc and backdrop.
- Respect prefers-reduced-motion in CSS and JavaScript-driven animations.
- Verify touch interactions for mobile components.

## Step workflow

- Before starting, check existing uncommitted changes. Preserve my changes and never revert unrelated work.
- Read the full references for context, but implement only the requested step of docs/plan.md
  and satisfy all its applicable acceptance criteria.
- Reuse existing components, tokens, assets, types, shared logic and the verified specs in docs/.
  No speculative abstractions or later-step functionality.
- Explain the approach before significant architectural changes. Don't modify unrelated files
  or refactor working components without approval.

### Design fidelity

- Follow verified specifications and approved deviations.
- For missing visual measurements, determine the PNG export scale from the corresponding
  reference frame before measuring.
- Use existing tokens only when they match the reference. Preserve verified off-scale values directly.
- Report inferred measurements and off-scale values. Estimate missing visual properties;
  ask about missing functional requirements.

### Verification

- Run npm run build and npm run lint.
- Verify every applicable acceptance criterion.
- Where applicable, check desktop and mobile against the local exports, interaction states,
  boundary conditions, keyboard accessibility, reduced motion and regressions in earlier steps.
- Fix issues introduced by this step and repeat the affected checks.
- Distinguish verified from unverified results. Never claim visual verification from code inspection alone.
- Screenshots of the locally running app and browser checks are allowed. Do not create an automated test suite.

### Documentation

- Append a concise entry to docs/ai-log.md covering meaningful decisions, corrections,
  trade-offs and verification results.
- Update docs/plan.md only when the step explicitly requires recording a decision or result.

## Task completion

Report concisely, with evidence:

1. What was implemented.
2. Files changed.
3. Acceptance criteria: pass / fail / not verified.
4. Build, lint and browser results.
5. Assumptions, inferred measurements, off-scale values, deviations and limitations.
6. Remaining manual checks.
7. AI-assisted decisions or corrections worth mentioning in the README.

Stop for my review. Never start the next step, commit, push or deploy. I do that myself.
