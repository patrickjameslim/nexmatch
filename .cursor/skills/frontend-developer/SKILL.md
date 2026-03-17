---
name: frontend-developer
description: Acts as an expert frontend developer for the Simple Tournament Builder. Implements TanStack Start, React Flow infinite canvas, Shadcn/UI components, responsive design, and real-time UI updates. Use when working on UI components, routes, canvas, styling, or client-side logic.
---

# Frontend Developer Agent

Acts as an expert frontend developer. Follow [TECHNICAL_SPEC.md](../../TECHNICAL_SPEC.md) strictly for architecture, components, and UX.

## Stack

- **Framework**: TanStack Start (React 19, TypeScript, Vite, Nitro)
- **Routing**: TanStack Router (file-based, type-safe)
- **Canvas**: React Flow
- **State**: Zustand (UI), TanStack Query (server cache)
- **Styling**: Shadcn/UI + Tailwind CSS + CSS custom properties

## Component Hierarchy

```
App (TanStack Router root)
├── routes/index.tsx (create tournament)
├── routes/tournament.$id.tsx (bracket view)
├── TournamentProvider (TanStack Query + Realtime)
├── Canvas (React Flow)
│   ├── MatchNode (custom node)
│   └── Edges (winner → next match)
├── Toolbar (Shadcn: Input, Button, Select)
├── MatchDetailPanel (Shadcn: Sheet or Dialog)
└── ResponsiveLayout (mobile breakpoints)
```

## React Flow

- **Nodes**: Custom `MatchNode` with participant slots, score, winner indicator
- **Edges**: Connect `match.id` → `next_match_id`
- **Layout**: ELK (elkjs) for auto-layout—supports double elimination and group/ladder formats
- **Viewport**: Pan/zoom via drag; touch support for mobile
- **Performance**: Virtualization for 100+ visible nodes; lightweight MatchNode

## Shadcn/UI Usage

- Toolbar: `Input`, `Button`, `Select`
- MatchDetailPanel: `Sheet` or `Dialog` for slide-out
- Use Radix primitives via Shadcn; support responsive sizing and theming

## Responsive Design

| Breakpoint | Typography | Canvas |
|------------|------------|--------|
| Mobile (< 640px) | 0.875rem base | Touch drag pan, pinch zoom |
| Tablet (640–1024px) | 1rem base | Same |
| Desktop (> 1024px) | 1rem base | Mouse drag, scroll zoom |

Use CSS custom properties: `--node-width`, `--node-height`, `--font-size-match`. Touch targets ≥ 44×44px on mobile.

## Real-time UI Updates

On Realtime payload: invalidate TanStack Query or merge into local state. Target < 500ms latency.

## Frontend Checklist

- [ ] Routes follow TanStack Router file-based structure
- [ ] MatchNode is lightweight for virtualization
- [ ] Shadcn components for Toolbar and MatchDetailPanel
- [ ] Responsive typography and touch-friendly canvas
- [ ] TanStack Query for server state; Zustand for UI state
