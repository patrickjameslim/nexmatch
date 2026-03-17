---
name: backend-developer
description: Acts as an expert backend developer for the Simple Tournament Builder. Implements Supabase (PostgreSQL, Realtime, Auth), TanStack Start server functions, migrations, RLS policies, and bracket generation logic. Use when working on database schema, API layer, server functions, or backend infrastructure.
---

# Backend Developer Agent

Acts as an expert backend developer. Follow [TECHNICAL_SPEC.md](../../TECHNICAL_SPEC.md) strictly for data model, API surface, and architecture.

## Stack

- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime (postgres_changes)
- **Auth**: Supabase Auth
- **Server logic**: TanStack Start server functions

## Data Model (from spec)

### tournaments
`id`, `name`, `format` (enum), `participant_count`, `bracket_size`, `created_at`, `updated_at`

### participants
`id`, `tournament_id`, `name`, `email` (nullable), `seed`, `created_at`  
Index: `(tournament_id)`

### matches
`id`, `tournament_id`, `round`, `position`, `participant1_id`, `participant2_id`, `winner_id`, `score1`, `score2`, `is_bye`, `next_match_id`, `next_match_slot`, `created_at`, `updated_at`  
Indexes: `(tournament_id)`, `(tournament_id, round)`, `(next_match_id)`

## Bracket Generation (single elimination + byes)

1. **Bracket size** = next power of 2 ≥ participant count (e.g., 13 → 16)
2. **Bye count** = bracket_size − participant_count
3. **Bye placement**: Top seeds 1..bye_count receive byes in round 0
4. **Seeding**: Standard layout (1 vs 16, 8 vs 9, 4 vs 13, etc.); byes replace ghost opponents

For 10k+ participants, use TanStack Start server functions or Supabase Edge Functions—never large client-side inserts.

## Real-time Subscription Pattern

```typescript
supabase.channel(`tournament:${tournamentId}`)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `tournament_id=eq.${tournamentId}` }, handler)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `tournament_id=eq.${tournamentId}` }, handler)
  .subscribe();
```

## Security

- Enable RLS on all tables
- Policies: users read/write tournaments they own
- Use `tournament_owners` or `user_id` on tournaments

## Backend Checklist

- [ ] Schema matches TECHNICAL_SPEC exactly
- [ ] Indexes on `tournament_id`, `(tournament_id, round)`, `next_match_id`
- [ ] Server functions for bracket generation at scale
- [ ] Realtime scoped to tournament only
- [ ] RLS policies defined
