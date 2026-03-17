# Simple Tournament Builder — Product Brief

## Vision

A lightweight, visual tournament builder that lets users design and manage single-elimination, double-elimination, or round-robin brackets on an infinite canvas—similar to diagramming tools like React Flow. Users can drag, connect, and arrange match nodes freely while the system maintains bracket logic.

---

## Target Users

- **Event organizers** — Creating brackets for local sports, esports, or game nights
- **Coaches & league admins** — Planning and visualizing tournament structures before events
- **Casual users** — Designing brackets for office pools, fantasy leagues, or friendly competitions

---

## Core Value Proposition

| Traditional bracket tools | This product |
|--------------------------|--------------|
| Fixed layouts, rigid structure | Infinite canvas — zoom, pan, arrange freely |
| Often form-heavy, text-first | Visual-first — nodes, edges, drag-and-drop |
| One bracket type per tool | Flexible — support multiple formats |
| Export to PDF/image only | Interactive, shareable, editable |

---

## Product Principles

1. **Simple first** — Start with single-elimination; add complexity later.
2. **Visual over form** — Every action should feel spatial and direct.
3. **Progressive disclosure** — Advanced options (seeding, byes, tiebreakers) appear when needed.
4. **Shareable** — Export or share a link so others can view or collaborate.

---

## Feature Scope

### Phase 1: MVP (Simple Tournament Builder)

**Must-have**

- [ ] **Infinite canvas** — Pan and zoom using React Flow (or similar)
- [ ] **Match nodes** — Draggable nodes representing a single match (e.g., "Match 1", "Match 2")
- [ ] **Edges** — Connect matches to show progression (winner of A → Match C)
- [ ] **Single-elimination** — Generate a bracket from a number of participants (4, 8, 16, 32)
- [ ] **Participant names** — Add/edit names in match nodes (e.g., "Team A vs Team B")
- [ ] **Auto-layout** — Optional auto-arrangement of nodes in a tree structure
- [ ] **Persist state** — Save/load bracket (localStorage or JSON export)

**Nice-to-have**

- [ ] Undo/redo
- [ ] Dark/light theme
- [ ] Responsive layout for smaller screens

### Phase 2: Enhanced Bracket Management

- [ ] **Double-elimination** — Losers bracket and grand finals
- [ ] **Round-robin** — Group stages with points/standings
- [ ] **Seeding** — Assign seeds (1–8) and auto-place in bracket
- [ ] **Byes** — Handle odd participant counts
- [ ] **Score entry** — Enter scores and auto-advance winners
- [ ] **Export** — PNG/SVG of the bracket

### Phase 3: Collaboration & Polish

- [ ] **Share links** — View-only or editable share URLs
- [ ] **Real-time collaboration** — Multiple editors (e.g., via Yjs/CRDT)
- [ ] **Templates** — Pre-built brackets (8-team single elim, 16-team double elim)
- [ ] **Mobile-friendly** — Touch gestures for pan/zoom

---

## User Stories (MVP)

1. **As an organizer**, I want to create a single-elimination bracket for 8 teams so that I can visualize the structure before the event.
2. **As an organizer**, I want to drag match nodes around the canvas so that I can arrange the bracket in a way that makes sense to me.
3. **As an organizer**, I want to add team names to each match so that I can fill in participants as they register.
4. **As an organizer**, I want to save my bracket so that I can come back and edit it later.
5. **As a viewer**, I want to pan and zoom the canvas so that I can explore a large bracket comfortably.

---

## Technical Direction

| Area | Recommendation |
|------|----------------|
| **Canvas** | React Flow — mature, infinite canvas, nodes + edges, pan/zoom |
| **Framework** | React + TypeScript |
| **State** | React state or Zustand for bracket data; React Flow for layout |
| **Persistence** | localStorage or JSON file export for MVP |
| **Styling** | Tailwind CSS or CSS modules |

---

## Success Metrics (MVP)

- **Usability** — User can create an 8-team bracket and add names in &lt; 2 minutes
- **Reliability** — No data loss on refresh (with save)
- **Performance** — Smooth pan/zoom with 32+ nodes

---

## Resolved Decisions

| Question | Decision |
|----------|----------|
| Bracket generation | Auto-generate from participant count |
| Bye system | Industry-standard: next power of 2; top seeds receive byes in round 1 |
| Responsiveness | Responsive-web MVP; scale typography/sizes on mobile; canvas scrollable via drag |

---

## Next Steps

1. Spike: React Flow setup — nodes, edges, custom match node component
2. Define data model — `Bracket`, `Match`, `Participant`, `Edge`
3. Implement bracket generator for single-elimination (4, 8, 16, 32)
4. Build custom match node with participant slots
5. Add save/load (localStorage + JSON export)

---

*Document version: 1.0 — March 2025*
