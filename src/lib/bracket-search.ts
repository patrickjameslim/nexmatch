import type { Match, Participant } from "./bracket-generator";

/**
 * Find a match node ID from a search query (participant name or match ID).
 * Returns the first match containing the participant (earliest round) or the match by ID.
 */
export function findMatchIdForSearch(
  query: string,
  matches: Match[],
  participants: Participant[]
): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // Match ID (exact)
  const matchById = matches.find((m) => m.id === trimmed);
  if (matchById) return matchById.id;

  // Participant name (partial, case-insensitive)
  const lower = trimmed.toLowerCase();
  const foundParticipant = participants.find((p) =>
    p.name.toLowerCase().includes(lower)
  );
  if (foundParticipant) {
    const matchWithParticipant = matches
      .filter(
        (m) =>
          m.participant1Id === foundParticipant.id ||
          m.participant2Id === foundParticipant.id
      )
      .sort((a, b) => a.round - b.round || a.position - b.position)[0];
    if (matchWithParticipant) return matchWithParticipant.id;
  }

  return null;
}
