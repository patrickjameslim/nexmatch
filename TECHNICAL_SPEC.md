# Simple Tournament Builder — Technical Specification

## Overview

This spec defines the architecture, data model, and implementation approach for a responsive-web MVP that supports real-time bracket updates and scales to 10,000+ participants.

---

## Architecture Summary

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | TanStack Start (React 19 + TypeScript + Vite + Nitro) | Full-stack, type-safe, SSR, server functions |
| **Canvas** | React Flow | Infinite canvas, nodes, edges, pan/zoom |
| **State** | Zustand + TanStack Query | Client state + server cache |
| **Backend** | Supabase (PostgreSQL + Realtime + Auth) | DB-integrated real-time, scales to millions |
| **Styling** | Shadcn/UI + Tailwind CSS + CSS custom properties | Accessible components, responsive, theming |
| **Deployment** | Vercel (TanStack Start/Nitro) + Supabase Cloud | Serverless, global edge |

---

## Why Supabase for Real-Time + 10k Scale

| Requirement | Supabase Solution |
|-------------|-------------------|
| **Real-time bracket changes** | Realtime broadcasts PostgreSQL row-level changes (INSERT/UPDATE/DELETE) to subscribed clients. No polling. |
| **10,000+ participants** | PostgreSQL handles millions of rows with proper indexing. Matches table indexed by `tournament_id` + `round`. |
| **Concurrent viewers** | Realtime uses Phoenix/Elixir channels—proven for 2M+ concurrent connections. |
| **Persistence + sync** | Single source of truth: DB writes trigger Realtime broadcasts. No sync layer to maintain. |
| **Cost** | Open source; Supabase Cloud has generous free tier; scales predictably. |

**Alternatives considered:**
- **Ably + Postgres** — More complex (two systems). Ably excels at pure pub/sub but we need persisted bracket data.
- **Liveblocks** — Optimized for document collaboration; less ideal for structured tournament data.
- **Custom (Node + Socket.io + Postgres)** — More control but higher ops burden; Supabase delivers faster.

---

## Data Model

### Entity Relationship

```
Tournament (1) ──< Participant (N)
Tournament (1) ──< Match (N)
Match (N) ──> Participant (0..1) [winner]
Match (N) ──> Participant (0..1) [participant1]
Match (N) ──> Participant (0..1) [participant2]
```

### Tables (PostgreSQL)

#### `tournaments`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | |
| name | text | Tournament name |
| format | enum | `single_elimination`, `double_elimination`, `round_robin` |
| participant_count | int | Number of participants (used for bracket generation) |
| bracket_size | int | Next power of 2 (e.g., 13 participants → 16) |
| pool_count | int | Number of pools/groups to divide each round into for display (default 1) |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `participants`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | |
| tournament_id | uuid (FK) | |
| name | text | Display name |
| email | text (nullable) | For check-ins, notifications; not displayed in bracket |
| seed | int | 1-based seed (1 = top seed); NULL if unseeded |
| created_at | timestamptz | |

**Index:** `(tournament_id)`

#### `matches`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | |
| tournament_id | uuid (FK) | |
| round | int | 0 = first round, 1 = second, etc. |
| position | int | Position within round (for ordering) |
| participant1_id | uuid (FK, nullable) | First slot; NULL if bye |
| participant2_id | uuid (FK, nullable) | Second slot; NULL if bye |
| winner_id | uuid (FK, nullable) | Set when match is completed |
| score1 | int (nullable) | |
| score2 | int (nullable) | |
| is_bye | boolean | True if one side is a bye |
| next_match_id | uuid (FK, nullable) | Match this winner advances to |
| next_match_slot | int | 1 or 2 (which slot in next match) |
| created_at | timestamptz | |
| updated_at | timestamptz | |

**Indexes:** `(tournament_id)`, `(tournament_id, round)`, `(next_match_id)`

---

## Bracket Generation Logic (Single Elimination + Byes)

### Algorithm

1. **Bracket size** = next power of 2 ≥ participant count  
   - 13 participants → 16  
   - 100 participants → 128  

2. **Bye count** = bracket_size − participant_count  
   - 13 participants → 3 byes  

3. **Bye placement** — Industry standard: top seeds receive byes in round 0.  
   - Seeds 1..bye_count get byes (advance to round 1 without playing).  
   - Remaining participants fill first-round matches.  

4. **Match structure**  
   - Round 0: `ceil(bracket_size / 2)` matches (first round, including byes).  
   - Round N: `round(N-1).matches / 2` until final (1 match).  

5. **Seeding pattern** — Standard bracket layout:  
   - Match 1: 1 vs 16, Match 2: 8 vs 9, Match 3: 4 vs 13, Match 4: 5 vs 12, etc.  
   - Byes replace "ghost" opponents (e.g., seed 1 vs bye).  

### Example: 5 Participants

- Bracket size: 8  
- Byes: 3 (seeds 1, 2, 3)  
- Round 0 matches: 4  
  - Match 1: 1 vs BYE → 1 advances  
  - Match 2: 2 vs BYE → 2 advances  
  - Match 3: 3 vs BYE → 3 advances  
  - Match 4: 4 vs 5  

---

## Real-Time Sync Strategy

### Subscription Model

```typescript
// Subscribe to all changes for a tournament
supabase
  .channel(`tournament:${tournamentId}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'matches',
    filter: `tournament_id=eq.${tournamentId}`,
  }, handleMatchChange)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'participants',
    filter: `tournament_id=eq.${tournamentId}`,
  }, handleParticipantChange)
  .subscribe();
```

### Update Flow

1. User edits match (e.g., sets winner) in UI.  
2. Frontend calls `supabase.from('matches').update({ winner_id })`.  
3. PostgreSQL applies change.  
4. Supabase Realtime broadcasts change to all subscribers.  
5. Other clients receive payload and merge into local state (TanStack Query invalidation or direct merge).

### Scale Considerations (10k Participants)

| Concern | Approach |
|---------|----------|
| **Match count** | ~10k matches; Realtime sends only changed rows, not full bracket. |
| **Viewer count** | Many viewers per tournament; Realtime channels scale horizontally. |
| **Initial load** | Paginate by round: `WHERE round = ? ORDER BY position LIMIT 100`. Or load rounds 0–2 first, lazy-load deeper rounds. |
| **Canvas performance** | React Flow virtualization: render only visible nodes. Custom `MatchNode` should be lightweight. |

---

## Frontend Architecture

### Component Hierarchy

```
App (TanStack Router root)
├── routes/
│   ├── index.tsx (create tournament)
│   └── tournament.$id.tsx (bracket view)
├── TournamentProvider (TanStack Query + Realtime subscription)
├── Canvas (React Flow)
│   ├── MatchNode (custom node)
│   ├── ByeNode (custom node, or variant of MatchNode)
│   └── Edges (winner → next match)
├── Toolbar (Shadcn: Input, Button, Select — participant count, generate, save)
├── MatchDetailPanel (Shadcn: Sheet or Dialog — slide-out for selected match)
└── ResponsiveLayout (mobile breakpoints)
```

### React Flow Configuration

- **Nodes:** Custom `MatchNode` with participant slots, score, winner indicator.  
- **Edges:** Connect `match.id` → `next_match_id` (from match data).  
- **Layout:** **ELK (elkjs)** for auto-layout—chosen for future extensibility (see Layout Strategy below).  
- **Viewport:** Pan/zoom via drag; touch support for mobile.

### Layout Strategy: ELK (elkjs)

Use **ELK** as the layout engine (not Dagre). ELK supports compound graphs, cross-hierarchy edges, and flexible configuration—required for future formats:

| Future format | Layout requirements | ELK fit |
|---------------|---------------------|---------|
| **Double elimination** | Winners bracket + losers bracket; losers drop down from winners to losers; cross-bracket edges; grand finals | Layered algorithm with partitioning; compound nodes for each bracket; handles cross-hierarchy edges |
| **Group/ladder** | Groups as clusters; participants within groups; ladder-style advancement to next round | Compound nodes (group = parent, participants = children); box or layered layout for group → next-round flow |

**Why ELK over Dagre:**
- Dagre: simpler, strict top-down hierarchy; struggles with cross-bracket edges in double elimination.
- ELK: compound graphs, ports, configurable layered/box/force algorithms; actively maintained.

**Implementation notes:**
- Single elimination (MVP): ELK layered layout, one tree.
- Double elimination: Two subgraphs (winners/losers) with `parentId` for grouping; ELK layered with custom spacing.
- Group/ladder: Group nodes as parents (`type: 'group'`, `extent: 'parent'`); participants as children; ELK box or layered for group arrangement.  

### Responsive Design

| Breakpoint | Typography | Node size | Canvas behavior |
|------------|------------|-----------|-----------------|
| Mobile (< 640px) | 0.875rem base, scale down | Smaller nodes, compact slots | Touch drag to pan, pinch to zoom |
| Tablet (640–1024px) | 1rem base | Medium nodes | Same |
| Desktop (> 1024px) | 1rem base | Full size | Mouse drag, scroll wheel zoom |

**Implementation:** Shadcn/UI components (Button, Input, Sheet, etc.) are built on Radix UI and Tailwind—they support responsive sizing and theming out of the box. CSS custom properties for `--node-width`, `--node-height`, `--font-size-match`, etc. Media queries update these. React Flow's `minZoom`/`maxZoom` and `defaultViewport` can be adjusted per breakpoint.

---

## API Surface

### Supabase Client (Frontend)

| Operation | Method |
|-----------|--------|
| Create tournament | `supabase.from('tournaments').insert()` |
| Generate bracket | Server function or client-side: insert matches + participants |
| Get tournament + matches | `supabase.from('matches').select('*, participant1:participants!participant1_id(*), participant2:participants!participant2_id(*)').eq('tournament_id', id)` |
| Update match (winner, score) | `supabase.from('matches').update()` |
| Update participant name | `supabase.from('participants').update()` |
| Subscribe to changes | `supabase.channel().on('postgres_changes', ...)` |

### TanStack Start Server Functions

TanStack Start server functions provide type-safe RPC between client and server. Use them to wrap Supabase calls for bracket generation and other mutations. For bracket generation at scale (10k matches), a server function can:
1. Accept `tournament_id`, `participant_count`.
2. Generate all matches in a transaction via Supabase.
3. Return or let Realtime push changes.

This avoids large client-side inserts and keeps logic centralized. Alternatively, Supabase Edge Functions can be used for the same purpose if server-side logic should run outside the app deployment.

---

## Security

| Concern | Approach |
|---------|----------|
| **Row-level security (RLS)** | Enable RLS on all tables. Policies: users can read/write tournaments they own (via `tournament_owners` or `user_id` on tournaments). |
| **Auth** | Supabase Auth (email or OAuth). Anonymous links for view-only (future). |
| **Rate limiting** | Supabase has built-in limits; Edge Functions can add custom throttling. |

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Initial load (8-team bracket) | < 1s |
| Initial load (10k bracket, first 3 rounds) | < 3s |
| Real-time update latency | < 500ms |
| Pan/zoom (60fps) | No jank with 100 visible nodes |
| Mobile touch response | < 100ms to start pan |

---

## Tech Stack Summary

| Category | Choice |
|----------|--------|
| Framework | TanStack Start (React 19, TypeScript, Vite, Nitro) |
| Routing | TanStack Router (file-based, type-safe) |
| Canvas | React Flow |
| Layout | elkjs (ELK) — for single/double elimination + group/ladder |
| State | Zustand (UI), TanStack Query (server cache) |
| Backend | Supabase (PostgreSQL, Realtime, Auth) |
| Styling | Shadcn/UI + Tailwind CSS |
| Hosting | Vercel (Nitro adapter) + Supabase Cloud |

---

*Document version: 1.0 — March 2025*
