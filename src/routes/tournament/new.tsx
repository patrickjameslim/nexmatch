import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { generateBracket } from "~/lib/bracket-generator";
import { saveTournament } from "~/lib/tournament-store";
import { cn } from "~/utils/cn";

export const Route = createFileRoute("/tournament/new")({
  component: NewTournament,
});

const PARTICIPANT_OPTIONS = [4, 8, 16, 32, 64, 128, 256, 512, 1024];
const MAX_INDIVIDUAL_INPUTS = 16;

function NewTournament() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [participantCount, setParticipantCount] = useState(8);
  const [customCount, setCustomCount] = useState("");
  const [poolCount, setPoolCount] = useState(1);
  const [participantNames, setParticipantNames] = useState<string[]>(() =>
    Array(16).fill("")
  );
  const [namesPaste, setNamesPaste] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveCount = customCount ? parseInt(customCount, 10) : participantCount;
  const useIndividualInputs = effectiveCount <= MAX_INDIVIDUAL_INPUTS;

  const handleParticipantNameChange = (index: number, value: string) => {
    setParticipantNames((prev) => {
      const next = [...prev];
      if (index >= next.length) {
        next.push(...Array(index - next.length + 1).fill(""));
      }
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (effectiveCount < 2 || effectiveCount > 10000) {
      setError("Participant count must be between 2 and 10,000.");
      return;
    }

    if (Number.isNaN(effectiveCount)) {
      setError("Please enter a valid number.");
      return;
    }

    setIsSubmitting(true);

    try {
      let names: string[] | undefined;
      if (useIndividualInputs) {
        names = participantNames.slice(0, effectiveCount);
      } else {
        const lines = namesPaste
          .split(/\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        names = lines.length > 0 ? lines : undefined;
      }

      const tournamentId = crypto.randomUUID();
      const { tournament, participants, matches } = generateBracket(
        tournamentId,
        effectiveCount,
        name || "Untitled Tournament",
        names,
        poolCount
      );

      saveTournament({ tournament, participants, matches });
      navigate({ to: "/tournament/$id", params: { id: tournamentId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create tournament.");
      setIsSubmitting(false);
    }
  };

  const bracketSize = Math.pow(2, Math.ceil(Math.log2(effectiveCount)));
  const byeCount = bracketSize - effectiveCount;
  const showBracketInfo =
    effectiveCount >= 2 &&
    effectiveCount <= 10000 &&
    !Number.isNaN(effectiveCount);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="container mx-auto max-w-xl px-4 py-8 sm:py-12">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create Tournament
        </h1>
        <p className="mt-2 text-muted-foreground">
          Create a single-elimination bracket. Byes are applied automatically for
          odd participant counts (top seeds receive byes).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section: Basics */}
        <section
          className="rounded-xl border border-border bg-background p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/5"
          aria-labelledby="basics-heading"
        >
          <h2
            id="basics-heading"
            className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Basics
          </h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tournament name</Label>
              <Input
                id="name"
                type="text"
                placeholder="e.g. Summer Championship 2025"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </section>

        {/* Section: Bracket size */}
        <section
          className="rounded-xl border border-border bg-background p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/5"
          aria-labelledby="bracket-heading"
        >
          <h2
            id="bracket-heading"
            className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Bracket size
          </h2>
          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Number of participants</Label>
              <div className="flex flex-wrap gap-2">
                {PARTICIPANT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setParticipantCount(n);
                      setCustomCount("");
                    }}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200",
                      (customCount ? parseInt(customCount, 10) === n : participantCount === n)
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-input bg-background hover:border-primary/50 hover:bg-accent/50"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom">Or enter custom (2–10,000)</Label>
              <Input
                id="custom"
                type="number"
                min={2}
                max={10000}
                placeholder="e.g. 13"
                value={customCount}
                onChange={(e) => setCustomCount(e.target.value)}
                className="w-full"
              />
            </div>

            {showBracketInfo && (
              <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                Bracket size: <strong className="text-foreground">{bracketSize}</strong> slots
                {byeCount > 0 && (
                  <> ({byeCount} byes)</>
                )}
              </p>
            )}
          </div>
        </section>

        {/* Section: Display */}
        <section
          className="rounded-xl border border-border bg-background p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/5"
          aria-labelledby="display-heading"
        >
          <h2
            id="display-heading"
            className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Display
          </h2>
          <div className="space-y-3">
            <div>
              <Label>Pools / groups</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Divide each round into groups for easier viewing on large brackets.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 4, 8, 16].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPoolCount(n)}
                  className={cn(
                    "rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200",
                    poolCount === n
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-input bg-background hover:border-primary/50 hover:bg-accent/50"
                  )}
                >
                  {n === 1 ? "1 (no groups)" : n}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section: Participants */}
        <section
          className="rounded-xl border border-border bg-background p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/5"
          aria-labelledby="participants-heading"
        >
          <h2
            id="participants-heading"
            className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Participant names
            <span className="ml-2 font-normal normal-case text-muted-foreground">
              (optional)
            </span>
          </h2>
          <div className="space-y-4">
            {useIndividualInputs ? (
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-input bg-muted/30 p-3">
                {Array.from({ length: effectiveCount }, (_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-14 shrink-0 text-sm text-muted-foreground">
                      Seed {i + 1}
                    </span>
                    <Input
                      type="text"
                      placeholder={`Participant ${i + 1}`}
                      value={participantNames[i] ?? ""}
                      onChange={(e) => handleParticipantNameChange(i, e.target.value)}
                      className="flex-1"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Paste names, one per line. First line = Seed 1, second = Seed 2, etc.
                  Extra lines are ignored.
                </p>
                <textarea
                  className="min-h-[120px] w-full rounded-lg border border-input bg-muted/30 px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  placeholder="Team A&#10;Team B&#10;Team C&#10;..."
                  value={namesPaste}
                  onChange={(e) => setNamesPaste(e.target.value)}
                  rows={6}
                />
              </div>
            )}
          </div>
        </section>

        {/* Error */}
        {error && (
          <div
            className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild className="min-h-11">
            <a href="/">Cancel</a>
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="min-h-11 flex-1 shadow-sm sm:flex-initial"
          >
            {isSubmitting ? "Creating…" : "Create Tournament"}
          </Button>
        </div>
      </form>
      </div>
    </main>
  );
}
