/**
 * Bracket generation for single elimination with byes.
 * See TECHNICAL_SPEC.md for algorithm.
 */

export type TournamentFormat = "single_elimination" | "double_elimination" | "round_robin";

export interface Participant {
  id: string;
  tournamentId: string;
  name: string;
  email?: string | null;
  seed: number;
}

export interface Match {
  id: string;
  tournamentId: string;
  round: number;
  position: number;
  participant1Id: string | null;
  participant2Id: string | null;
  winnerId: string | null;
  score1: number | null;
  score2: number | null;
  isBye: boolean;
  nextMatchId: string | null;
  nextMatchSlot: 1 | 2;
}

export interface Tournament {
  id: string;
  name: string;
  format: TournamentFormat;
  participantCount: number;
  bracketSize: number;
  /** Number of pools/groups to divide each round into for display. Default 1. */
  poolCount: number;
  createdAt: string;
  updatedAt: string;
}

function nextPowerOf2(n: number): number {
  if (n <= 1) return 1;
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Standard bracket seeding: Match 1 = 1 vs 16, Match 2 = 8 vs 9, etc.
 * Returns [seed1, seed2] for each first-round match position.
 */
function getFirstRoundPairings(bracketSize: number): Array<[number, number]> {
  const pairings: Array<[number, number]> = [];
  const numMatches = bracketSize / 2;

  // Standard bracket: 1 vs 16, 8 vs 9, 4 vs 13, 5 vs 12, ...
  for (let i = 0; i < numMatches; i++) {
    const top = i + 1;
    const bottom = bracketSize - i;
    pairings.push([top, bottom]);
  }

  return pairings;
}

export function generateBracket(
  tournamentId: string,
  participantCount: number,
  name: string = "Untitled Tournament",
  participantNames?: string[],
  poolCount: number = 1
): { tournament: Tournament; participants: Participant[]; matches: Match[] } {
  const bracketSize = nextPowerOf2(participantCount);
  const now = new Date().toISOString();

  const tournament: Tournament = {
    id: tournamentId,
    name,
    format: "single_elimination",
    participantCount,
    bracketSize,
    poolCount: Math.max(1, Math.min(poolCount, 64)),
    createdAt: now,
    updatedAt: now,
  };

  // Create participants (seeds 1..participantCount)
  const participants: Participant[] = [];
  for (let seed = 1; seed <= participantCount; seed++) {
    const nameFromInput = participantNames?.[seed - 1]?.trim();
    participants.push({
      id: generateId(),
      tournamentId,
      name: nameFromInput || `Participant ${seed}`,
      seed,
    });
  }

  // Build match tree
  const matches: Match[] = [];
  const matchIdsByRoundAndPos: Map<number, Map<number, string>> = new Map();

  const pairings = getFirstRoundPairings(bracketSize);
  const numFirstRoundMatches = bracketSize / 2;

  // Round 0: first round
  // Bye = seed > participantCount (ghost slot, e.g. seed 6,7,8 when only 5 participants)
  for (let pos = 0; pos < numFirstRoundMatches; pos++) {
    const [seed1, seed2] = pairings[pos];
    const matchId = generateId();
    const isBye1 = seed1 > participantCount;
    const isBye2 = seed2 > participantCount;

    const p1 = !isBye1 ? participants.find((p) => p.seed === seed1) : null;
    const p2 = !isBye2 ? participants.find((p) => p.seed === seed2) : null;

    matches.push({
      id: matchId,
      tournamentId,
      round: 0,
      position: pos,
      participant1Id: isBye1 ? null : p1?.id ?? null,
      participant2Id: isBye2 ? null : p2?.id ?? null,
      winnerId: null,
      score1: null,
      score2: null,
      isBye: isBye1 || isBye2,
      nextMatchId: null,
      nextMatchSlot: 1,
    });

    if (!matchIdsByRoundAndPos.has(0)) {
      matchIdsByRoundAndPos.set(0, new Map());
    }
    matchIdsByRoundAndPos.get(0)!.set(pos, matchId);
  }

  // Build subsequent rounds and wire next_match_id
  let currentRoundMatches = numFirstRoundMatches;
  let round = 1;

  while (currentRoundMatches > 1) {
    const prevRoundMap = matchIdsByRoundAndPos.get(round - 1)!;
    const thisRoundMap = new Map<number, string>();

    for (let pos = 0; pos < currentRoundMatches / 2; pos++) {
      const matchId = generateId();
      const prevPos1 = pos * 2;
      const prevPos2 = pos * 2 + 1;
      const prevMatch1Id = prevRoundMap.get(prevPos1)!;
      const prevMatch2Id = prevRoundMap.get(prevPos2)!;

      matches.push({
        id: matchId,
        tournamentId,
        round,
        position: pos,
        participant1Id: null,
        participant2Id: null,
        winnerId: null,
        score1: null,
        score2: null,
        isBye: false,
        nextMatchId: null,
        nextMatchSlot: 1,
      });

      thisRoundMap.set(pos, matchId);

      // Wire previous matches to this one
      const prevMatch1 = matches.find((m) => m.id === prevMatch1Id)!;
      const prevMatch2 = matches.find((m) => m.id === prevMatch2Id)!;
      prevMatch1.nextMatchId = matchId;
      prevMatch1.nextMatchSlot = 1;
      prevMatch2.nextMatchId = matchId;
      prevMatch2.nextMatchSlot = 2;
    }

    matchIdsByRoundAndPos.set(round, thisRoundMap);
    currentRoundMatches /= 2;
    round++;
  }

  return { tournament, participants, matches };
}
