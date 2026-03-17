# Simple Tournament Builder — User Story Backlog

## Product Decisions (Resolved)

| Question | Decision |
|----------|----------|
| Bracket generation | Auto-generate from participant count |
| Bye system | Industry-standard: next power of 2, top seeds receive byes in round 1 |
| Responsiveness | Responsive-web MVP; scale typography/sizes on mobile; canvas scrollable via drag |

---

## Epic 1: Tournament Creation & Bracket Generation

### US-1.1: Create tournament from participant count

**As an** event organizer  
**I want to** specify the number of participants and auto-generate a single-elimination bracket  
**So that** I can quickly set up a tournament without manually creating each match.

**Acceptance criteria:**
- [ ] User can enter a participant count (2–10,000).
- [ ] System calculates bracket size as next power of 2 (e.g., 13 → 16).
- [ ] System generates all matches with correct round and position.
- [ ] Byes are applied per industry standard: top seeds (1 through bye_count) receive byes in round 1.
- [ ] Bracket is rendered on the infinite canvas with match nodes and edges.
- [ ] Empty participant slots show placeholder text (e.g., "TBD" or "Bye").

**Definition of done:** Bracket displays correctly for 4, 8, 13, 100 participants.

---

### US-1.2: Add and edit participant names

**As an** event organizer  
**I want to** add or edit participant names in the bracket  
**So that** I can assign teams/players to matches as they register.

**Acceptance criteria:**
- [ ] User can click a participant slot in a match node to edit the name.
- [ ] Names persist when saved (via Supabase).
- [ ] Participant names are displayed in both slots of a match.
- [ ] Empty slots display "TBD" or similar placeholder.
- [ ] Bye slots display "Bye" and are not editable.
- [ ] Changes sync in real-time to other viewers (if backend connected).

---

### US-1.3: Save and load tournament

**As an** event organizer  
**I want to** save my tournament and load it later  
**So that** I don't lose my work and can continue editing.

**Acceptance criteria:**
- [ ] User can save tournament (creates/updates in Supabase).
- [ ] User can load a tournament by ID (e.g., from URL).
- [ ] On load, bracket structure, participant names, and match results are restored.
- [ ] Unsaved changes prompt user before navigation (optional for MVP).

---

## Epic 2: Infinite Canvas Experience

### US-2.1: Pan and zoom the canvas

**As a** user  
**I want to** pan and zoom the infinite canvas  
**So that** I can navigate large brackets and focus on areas of interest.

**Acceptance criteria:**
- [ ] User can pan by dragging the canvas background (mouse or touch).
- [ ] User can zoom with scroll wheel (desktop) or pinch (mobile).
- [ ] Zoom has sensible min/max limits (e.g., 0.1x–2x).
- [ ] Touch drag works on mobile for panning; no accidental node drags when panning.
- [ ] Canvas is scrollable via drag on all viewport sizes.

---

### US-2.2: Drag match nodes (optional layout)

**As an** event organizer  
**I want to** optionally drag match nodes to rearrange the layout  
**So that** I can organize the bracket in a way that makes sense to me.

**Acceptance criteria:**
- [ ] Match nodes are draggable.
- [ ] Edges update when nodes are moved (React Flow handles this).
- [ ] Node positions persist on save (if we store x/y).
- [ ] Auto-layout button restores default tree layout (optional).

**Note:** MVP may use auto-layout only; drag can be Phase 2.

---

## Epic 3: Responsive Design

### US-3.1: Responsive typography and sizing

**As a** mobile user  
**I want** typography and UI elements to scale appropriately on my device  
**So that** the bracket is readable and usable on small screens.

**Acceptance criteria:**
- [ ] Base font size scales: mobile (< 640px) uses smaller base (e.g., 0.875rem), desktop uses 1rem.
- [ ] Match node width/height scale with viewport (CSS custom properties or media queries).
- [ ] Touch targets are at least 44×44px on mobile.
- [ ] Toolbar and controls are usable on mobile (stack or collapse as needed).

---

### US-3.2: Touch-friendly canvas on mobile

**As a** mobile user  
**I want** to interact with the canvas using touch gestures  
**So that** I can pan, zoom, and tap matches on my phone or tablet.

**Acceptance criteria:**
- [ ] Single-finger drag pans the canvas.
- [ ] Pinch-to-zoom works.
- [ ] Tapping a match node selects it (or opens detail panel).
- [ ] No double-tap zoom conflict (or it's disabled).
- [ ] Canvas remains scrollable via dragging on mobile.

---

## Epic 4: Real-Time Collaboration (MVP Scope)

### US-4.1: Real-time bracket updates

**As a** viewer or co-organizer  
**I want** to see bracket changes in real time when someone else edits  
**So that** we can collaborate or follow live updates.

**Acceptance criteria:**
- [ ] When user A updates a match (winner, score, participant name), user B sees the change within ~500ms.
- [ ] No full page reload required.
- [ ] Subscription is scoped to the current tournament only.
- [ ] Reconnection works if connection drops (Supabase client handles this).

---

## Epic 5: Match Management (MVP Scope)

### US-5.1: Set match winner and advance

**As an** event organizer  
**I want to** set the winner of a match and have them advance to the next round  
**So that** the bracket reflects progress as matches complete.

**Acceptance criteria:**
- [ ] User can select winner from the two participants (or bye) in a match.
- [ ] Winner appears in the next match's participant slot automatically.
- [ ] Bye winner advances automatically (no manual action needed for bye matches).
- [ ] Winner selection persists and syncs in real time.

---

### US-5.2: Enter match scores (optional MVP)

**As an** event organizer  
**I want to** optionally enter scores for a match  
**So that** I can record the result for display or reporting.

**Acceptance criteria:**
- [ ] User can enter score1 and score2 for a match.
- [ ] Scores display in the match node.
- [ ] Scores persist and sync in real time.
- [ ] Scores are optional (winner can be set without scores).

---

## Epic 6: Scale & Performance

### US-6.1: Handle large brackets (10k participants)

**As an** event organizer running a large tournament  
**I want** the system to handle 10,000+ participants  
**So that** I can use this for major events.

**Acceptance criteria:**
- [ ] Bracket generation completes for 10,000 participants (via Edge Function or batched insert).
- [ ] Initial load shows first few rounds quickly; deeper rounds load on demand or pagination.
- [ ] Canvas uses virtualization: only visible nodes are rendered.
- [ ] Pan/zoom remains smooth with 100+ visible nodes.
- [ ] Real-time updates for a single match do not re-fetch entire bracket.

---

## Priority & Sprint Suggestion

| Priority | Story | Epic | Sprint |
|----------|-------|------|--------|
| P0 | US-1.1 | Bracket generation | 1 |
| P0 | US-2.1 | Canvas | 1 |
| P0 | US-3.1, US-3.2 | Responsive | 1 |
| P0 | US-1.2 | Participants | 1 |
| P0 | US-1.3 | Save/load | 1 |
| P0 | US-5.1 | Match winner | 1 |
| P1 | US-4.1 | Real-time | 2 |
| P1 | US-5.2 | Scores | 2 |
| P1 | US-2.2 | Drag nodes | 2 |
| P2 | US-6.1 | Scale (10k) | 3 |

---

*Document version: 1.0 — March 2025*
