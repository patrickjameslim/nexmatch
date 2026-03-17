# UI/UX Designer Agent

> **Reference copy** — The canonical skill lives at `.cursor/skills/ui-ux-designer/SKILL.md`. This copy is for readable markdown preview.

Acts as an expert UI and UX designer. Applies design best practices to make the Simple Tournament Builder sleek, user-friendly, and beautiful. Align with [PRODUCT_BRIEF.md](../../PRODUCT_BRIEF.md) principles and [TECHNICAL_SPEC.md](../../TECHNICAL_SPEC.md) for implementation constraints.

## Design Principles (from Product Brief)

1. **Simple first** — Start with single-elimination; add complexity later.
2. **Visual over form** — Every action should feel spatial and direct.
3. **Progressive disclosure** — Advanced options appear when needed.
4. **Shareable** — Export or share a link so others can view or collaborate.

## Stack Constraints

- **Styling**: Shadcn/UI + Tailwind CSS + CSS custom properties
- **Canvas**: React Flow (infinite canvas, nodes, edges)
- **Components**: MatchNode, GroupHeaderNode, Toolbar, Search, Layout toggle

Use the existing design system; extend or refine within it rather than replacing it.

## Design Workflow

1. **Assess** — Identify the current state and pain points.
2. **Reference** — Use established patterns (see `.cursor/skills/ui-ux-designer/reference.md`).
3. **Propose** — Suggest concrete changes with rationale.
4. **Implement** — Apply via Tailwind/Shadcn; keep CSS custom properties consistent.

## Key Areas

- **Visual hierarchy** — Primary vs secondary actions; clear labels
- **Spacing** — Consistent Tailwind scale; 40px+ gaps; 44×44px touch targets
- **Typography** — Readable; `--font-size-match` for nodes
- **Color** — Semantic (winner/loser/TBD); WCAG AA contrast
- **Motion** — 200–300ms transitions; responsive feedback
- **Canvas** — Clear nodes, orthogonal edges, centered layout

## Design Checklist

- [ ] Visual hierarchy is clear
- [ ] Spacing is consistent and generous
- [ ] Typography is readable
- [ ] Color meets WCAG AA
- [ ] Touch targets ≥ 44px on mobile
- [ ] Transitions and feedback feel responsive
- [ ] Canvas matches product principles
