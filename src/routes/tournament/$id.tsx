import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useRef } from "react";
import { BracketCanvas, type BracketCanvasFocusHandle } from "~/components/BracketCanvas";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { TournamentProvider } from "~/contexts/TournamentContext";
import {
  loadTournament,
  updateParticipantName,
  type StoredTournament,
} from "~/lib/tournament-store";
import { findMatchIdForSearch } from "~/lib/bracket-search";

export const Route = createFileRoute("/tournament/$id")({
  component: TournamentBracket,
});

function TournamentBracket() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<StoredTournament | null | "loading">("loading");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const bracketFocusRef = useRef<BracketCanvasFocusHandle>(null);

  useEffect(() => {
    setData(loadTournament(id) ?? null);
  }, [id]);

  const tournamentData = data && data !== "loading" ? data : null;

  const handleSearch = useCallback(() => {
    if (!tournamentData) return;
    setSearchError(null);
    const matchId = findMatchIdForSearch(
      searchQuery,
      tournamentData.matches,
      tournamentData.participants
    );
    if (matchId) {
      bracketFocusRef.current?.focusOnNode(matchId);
    } else {
      setSearchError("No match or participant found.");
    }
  }, [searchQuery, tournamentData]);

  const handleParticipantNameChange = useCallback(
    (participantId: string, newName: string) => {
      if (!tournamentData) return;
      const { participants } = tournamentData;
      const trimmed = newName.trim();
      const participant = participants.find((p) => p.id === participantId);
      if (!participant || participant.name === trimmed) return;
      const updatedParticipants = participants.map((p) =>
        p.id === participantId ? { ...p, name: trimmed || p.name } : p
      );
      setData({ ...tournamentData, participants: updatedParticipants });
      updateParticipantName(id, participantId, trimmed || participant.name);
    },
    [id, tournamentData]
  );

  if (data === "loading") {
    return (
      <main className="flex h-screen flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Loading bracket…</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-4 text-2xl font-bold">Tournament not found</h1>
        <p className="mb-6 text-muted-foreground">
          This tournament may have been deleted or the link is invalid.
        </p>
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
        >
          Back to Home
        </button>
      </main>
    );
  }

  const { tournament, participants, matches } = data;

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="shrink-0 flex flex-col gap-2 border-b px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold">{tournament.name}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-1 items-center gap-2 sm:flex-initial">
            <Input
              type="search"
              placeholder="Search participant or match ID…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="min-w-[200px] max-w-[280px]"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleSearch}>
              Go
            </Button>
          </div>
          {searchError && (
            <span className="text-sm text-destructive">{searchError}</span>
          )}
          <span className="text-sm text-muted-foreground">
            {tournament.participantCount} participants · {tournament.bracketSize} slots
            · Click a name to edit
          </span>
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="rounded-md border px-4 py-2 hover:bg-accent hover:text-accent-foreground"
          >
            Home
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-hidden">
        <TournamentProvider onParticipantNameChange={handleParticipantNameChange}>
          <BracketCanvas
          matches={matches}
          participants={participants}
          poolCount={tournament.poolCount ?? 1}
          focusRef={bracketFocusRef}
        />
        </TournamentProvider>
      </div>
    </main>
  );
}
