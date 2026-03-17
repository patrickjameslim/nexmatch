# UI/UX Design Reference — Best Practices

Reference for the UI/UX Designer agent. Use when proposing or implementing design improvements.

---

## Layout Patterns

| Pattern | Use case | Example |
|--------|----------|---------|
| **Progressive disclosure** | Complex flows | Show basic options first; "Advanced" reveals more |
| **Card-based** | Grouped content | Match nodes, group headers |
| **Sticky header/toolbar** | Long content | Toolbar stays visible while canvas scrolls |
| **Flexible grid** | Responsive layout | Breakpoints: sm (640), md (768), lg (1024) |

---

## Component Patterns

| Component | Best practice |
|-----------|---------------|
| **Buttons** | Primary for main action; outline/ghost for secondary; destructive for delete |
| **Inputs** | Label above or floating; placeholder as hint, not label; clear validation feedback |
| **Select** | Shadcn Select; show current value; keyboard navigable |
| **Search** | Debounced; clear affordance; results or "no results" feedback |
| **Tabs/Toggle** | Use for mutually exclusive modes (e.g., single vs double sided) |

---

## Visual Design Patterns

| Area | Best practice |
|------|---------------|
| **Whitespace** | More space = calmer, premium feel; avoid cramped layouts |
| **Borders** | Subtle (1px, muted); use for separation, not decoration |
| **Shadows** | Light elevation; avoid heavy drop shadows |
| **Rounded corners** | Consistent radius (e.g., `rounded-lg`); match Shadcn tokens |
| **Icons** | Lucide or similar; consistent size; semantic meaning |

---

## UX Patterns

| Pattern | Description |
|---------|-------------|
| **Immediate feedback** | Every action shows a result (hover, focus, success) |
| **Undo/redo** | Support Ctrl+Z for reversible actions |
| **Empty states** | Clear CTA when no data (e.g., "Create tournament") |
| **Error states** | Inline validation; toast for global errors |
| **Loading states** | Skeleton or spinner; avoid blank screens |

---

## Accessibility

- **Focus** — Visible focus ring; logical tab order
- **Labels** — All interactive elements have accessible names
- **Contrast** — WCAG AA minimum (4.5:1 text, 3:1 large)
- **Motion** — Respect `prefers-reduced-motion` for animations

---

## Tournament/Canvas-Specific

| Element | Pattern |
|---------|---------|
| **Match node** | Winner highlighted (accent); loser muted; TBD neutral |
| **Edges** | Step/orthogonal; avoid overlapping; clear flow direction |
| **Group headers** | Larger font; distinct from match content; gap below |
| **Layout toggle** | Single vs double sided; icon or label; persist preference |
| **Search** | Scroll-to-match; highlight or focus target |

---

## Anti-Patterns to Avoid

- Cluttered toolbars with too many actions
- Low-contrast text or buttons
- Inconsistent spacing or alignment
- Missing loading/error states
- Tiny touch targets on mobile
- Overly decorative elements that distract from content
