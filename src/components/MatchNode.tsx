import { memo, useState, useCallback } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { cn } from "~/utils/cn";
import { useTournamentContext } from "~/contexts/TournamentContext";

export interface MatchNodeData {
  matchId: string;
  round: number;
  position: number;
  participant1Id: string | null;
  participant2Id: string | null;
  participant1Name: string;
  participant2Name: string;
  winnerId: string | null;
  score1: number | null;
  score2: number | null;
  isBye: boolean;
  /** When true (double sided right side), source is on left, target on right */
  isRightSide?: boolean;
  /** When true (double sided final), has target handles on both left and right */
  isFinal?: boolean;
  /** When true (single sided final), target left only, no source handle on right */
  isSingleSidedFinal?: boolean;
}

function ParticipantSlot({
  participantId: id,
  name,
  isWinner,
  isBye,
  onNameChange,
}: {
  participantId: string | null;
  name: string;
  isWinner: boolean;
  isBye: boolean;
  onNameChange?: (participantId: string, newName: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(name);

  const handleSave = useCallback(() => {
    if (id && onNameChange && editValue.trim() !== name) {
      onNameChange(id, editValue.trim());
    }
    setIsEditing(false);
  }, [id, onNameChange, editValue, name]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") {
      setEditValue(name);
      setIsEditing(false);
    }
  };

  if (isBye || !id) {
    return <span className="truncate text-muted-foreground">{name || "Bye"}</span>;
  }

  if (isEditing && onNameChange) {
    return (
      <input
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        autoFocus
        className="min-w-0 flex-1 rounded border bg-background px-1 py-0.5 text-inherit focus:outline-none focus:ring-1 focus:ring-ring"
        onPointerDown={(e) => e.stopPropagation()}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (onNameChange) {
          setEditValue(name);
          setIsEditing(true);
        }
      }}
      className={cn(
        "min-w-0 flex-1 truncate text-left hover:rounded hover:bg-muted/50",
        onNameChange && "cursor-text"
      )}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {name || "TBD"}
    </button>
  );
}

function MatchNodeComponent({ data }: NodeProps<MatchNodeData>) {
  const onParticipantNameChange = useTournamentContext();
  const {
    participant1Id,
    participant2Id,
    participant1Name,
    participant2Name,
    winnerId,
    score1,
    score2,
    isBye,
    isRightSide,
    isFinal,
    isSingleSidedFinal,
  } = data;

  const targetPos = isRightSide ? Position.Right : Position.Left;
  const sourcePos = isRightSide ? Position.Left : Position.Right;
  const isFirstRound = data.round === 0;
  const p1Wins = winnerId === participant1Id;
  const p2Wins = winnerId === participant2Id;
  const isBye1 = !participant1Id;
  const isBye2 = !participant2Id;

  return (
    <div
      className={cn(
        "min-w-[var(--node-width,200px)] rounded-lg border-2 border-gray-200 bg-white px-3 py-2 shadow-sm dark:border-gray-700 dark:bg-gray-900",
        "text-[length:var(--font-size-match,0.875rem)]"
      )}
    >
      {!isFirstRound &&
        (isFinal && !isSingleSidedFinal ? (
          <>
            <Handle type="target" position={Position.Left} id="left" className="!h-2 !w-2 !border-2" />
            <Handle type="target" position={Position.Right} id="right" className="!h-2 !w-2 !border-2" />
          </>
        ) : !isFirstRound ? (
          <Handle type="target" position={targetPos} id={isRightSide ? "right" : "left"} className="!h-2 !w-2 !border-2" />
        ) : null)}
      <div className="space-y-1">
        <div
          className={cn(
            "flex items-center justify-between gap-2 rounded px-2 py-1",
            p1Wins && "bg-emerald-100 dark:bg-emerald-900/30"
          )}
        >
          <ParticipantSlot
            participantId={participant1Id}
            name={participant1Name}
            isWinner={p1Wins}
            isBye={isBye1}
            onNameChange={onParticipantNameChange}
          />
          {score1 !== null && <span className="shrink-0 font-mono">{score1}</span>}
        </div>
        <div className="text-center text-muted-foreground">vs</div>
        <div
          className={cn(
            "flex items-center justify-between gap-2 rounded px-2 py-1",
            p2Wins && "bg-emerald-100 dark:bg-emerald-900/30"
          )}
        >
          <ParticipantSlot
            participantId={participant2Id}
            name={participant2Name}
            isWinner={p2Wins}
            isBye={isBye2}
            onNameChange={onParticipantNameChange}
          />
          {score2 !== null && <span className="shrink-0 font-mono">{score2}</span>}
        </div>
      </div>
      {!isFinal && !isSingleSidedFinal && (
        <Handle type="source" position={sourcePos} id={isRightSide ? "left" : "right"} className="!h-2 !w-2 !border-2" />
      )}
    </div>
  );
}

export const MatchNode = memo(MatchNodeComponent);
