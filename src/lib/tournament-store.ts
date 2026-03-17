import type { Tournament, Participant, Match } from "./bracket-generator";

const STORAGE_KEY = "simple-tournament-builder";

export interface StoredTournament {
  tournament: Tournament;
  participants: Participant[];
  matches: Match[];
}

export function saveTournament(data: StoredTournament): void {
  if (typeof window === "undefined") return;
  const key = `${STORAGE_KEY}:${data.tournament.id}`;
  localStorage.setItem(key, JSON.stringify(data));
  // Keep list of tournament IDs for listing
  const ids = getTournamentIds();
  if (!ids.includes(data.tournament.id)) {
    ids.push(data.tournament.id);
    localStorage.setItem(`${STORAGE_KEY}:ids`, JSON.stringify(ids));
  }
}

export function loadTournament(id: string): StoredTournament | null {
  if (typeof window === "undefined") return null;
  const key = `${STORAGE_KEY}:${id}`;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredTournament;
  } catch {
    return null;
  }
}

export function updateParticipantName(
  tournamentId: string,
  participantId: string,
  newName: string
): boolean {
  if (typeof window === "undefined") return false;
  const data = loadTournament(tournamentId);
  if (!data) return false;
  const participant = data.participants.find((p) => p.id === participantId);
  if (!participant) return false;
  participant.name = newName.trim() || participant.name;
  saveTournament(data);
  return true;
}

export function getTournamentIds(): string[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(`${STORAGE_KEY}:ids`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}
