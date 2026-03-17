import { createContext, useContext } from "react";

type OnParticipantNameChange = (participantId: string, newName: string) => void;

const TournamentContext = createContext<OnParticipantNameChange | null>(null);

export function TournamentProvider({
  children,
  onParticipantNameChange,
}: {
  children: React.ReactNode;
  onParticipantNameChange?: OnParticipantNameChange;
}) {
  return (
    <TournamentContext.Provider value={onParticipantNameChange ?? null}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournamentContext() {
  return useContext(TournamentContext);
}
