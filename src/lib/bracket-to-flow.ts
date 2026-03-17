import type { Node, Edge } from "reactflow";
import type { Match, Participant } from "./bracket-generator";
import type { MatchNodeData } from "~/components/MatchNode";
import type { GroupHeaderNodeData } from "~/components/GroupHeaderNode";

export function convertBracketToFlow(
  matches: Match[],
  participants: Participant[]
): { nodes: Node<MatchNodeData>[]; edges: Edge[] } {
  const participantMap = new Map(participants.map((p) => [p.id, p]));

  const nodes: Node<MatchNodeData>[] = matches.map((m) => {
    const p1 = m.participant1Id ? participantMap.get(m.participant1Id) : null;
    const p2 = m.participant2Id ? participantMap.get(m.participant2Id) : null;
    const p1Name = p1 ? p1.name : m.isBye ? "Bye" : "TBD";
    const p2Name = p2 ? p2.name : m.isBye ? "Bye" : "TBD";

    return {
      id: m.id,
      type: "match",
      position: { x: 0, y: 0 },
      data: {
        matchId: m.id,
        round: m.round,
        position: m.position,
        participant1Id: m.participant1Id,
        participant2Id: m.participant2Id,
        participant1Name: p1Name,
        participant2Name: p2Name,
        winnerId: m.winnerId,
        score1: m.score1,
        score2: m.score2,
        isBye: m.isBye,
      },
    };
  });

  const edges: Edge[] = matches
    .filter((m) => m.nextMatchId)
    .map((m) => ({
      id: `${m.id}-${m.nextMatchId}`,
      source: m.id,
      target: m.nextMatchId!,
      sourceHandle: "right",
      targetHandle: "left",
      type: "step",
    }));

  return { nodes, edges };
}

export type BracketNode = Node<MatchNodeData> | Node<GroupHeaderNodeData>;

export type BracketLayoutMode = "single" | "double";

export function updateEdgesForDoubleLayout(
  nodes: BracketNode[],
  edges: Edge[]
): Edge[] {
  const matchNodes = nodes.filter(
    (n): n is Node<MatchNodeData> => n.type === "match"
  );
  const nodeDataMap = new Map(
    matchNodes.map((n) => [n.id, n.data as MatchNodeData])
  );

  return edges.map((e) => {
    const sourceData = nodeDataMap.get(e.source);
    const targetData = nodeDataMap.get(e.target);
    const sourceRight = sourceData?.isRightSide ?? false;
    const targetRight = targetData?.isRightSide ?? false;
    const targetFinal = targetData?.isFinal ?? false;

    return {
      ...e,
      sourceHandle: sourceRight ? "left" : "right",
      targetHandle: targetFinal
        ? sourceRight
          ? "right"
          : "left"
        : targetRight
          ? "right"
          : "left",
    };
  });
}

export async function layoutWithElk(
  nodes: Node<MatchNodeData>[],
  edges: Edge[],
  poolCount: number = 1,
  layoutMode: BracketLayoutMode = "single"
): Promise<{ nodes: BracketNode[]; edges: Edge[] }> {
  const laidOutNodes = simpleLayout(nodes, poolCount, layoutMode);

  const finalEdges =
    layoutMode === "double"
      ? updateEdgesForDoubleLayout(laidOutNodes, edges)
      : edges;

  return { nodes: laidOutNodes, edges: finalEdges };
}

/** MatchNode dimensions - must match CSS --node-width (260px at sm+) */
const NODE_WIDTH = 260;
const NODE_HEIGHT = 170; // Content + padding + borders; conservative to prevent overlap

/** Minimum gap between nodes (user requirement: at least 40px) */
const MIN_NODE_GAP = 60;
/** Gap between pools within a round */
const POOL_GAP = 80;
/** Gap between rounds */
const ROUND_GAP = 100;
/** Gap between stacked groups */
const GROUP_GAP = 56;
/** Height reserved for group header (accommodates text-3xl) */
const HEADER_HEIGHT = 56;
/** Gap between group header and first match node */
const HEADER_MATCH_GAP = 40;

/**
 * Build converging y-positions (logical units) for a set of matches per round.
 */
function buildConvergingYPositions(
  rounds: Map<number, Node<MatchNodeData>[]>,
  maxRound: number,
  getRoundNodes: (r: number) => Node<MatchNodeData>[]
): Map<number, Map<number, number>> {
  const yByRound = new Map<number, Map<number, number>>();
  for (let r = 0; r <= maxRound; r++) {
    const roundNodes = getRoundNodes(r);
    const count = roundNodes.length;
    const thisRoundY = new Map<number, number>();

    if (r === 0) {
      for (let pos = 0; pos < count; pos++) {
        thisRoundY.set(pos, pos);
      }
    } else {
      const prevRoundY = yByRound.get(r - 1)!;
      for (let pos = 0; pos < count; pos++) {
        const y1 = prevRoundY.get(pos * 2) ?? pos * 2;
        const y2 = prevRoundY.get(pos * 2 + 1) ?? pos * 2 + 1;
        thisRoundY.set(pos, (y1 + y2) / 2);
      }
    }
    yByRound.set(r, thisRoundY);
  }
  return yByRound;
}

/**
 * Single sided: left-to-right, participants on left, converges to right.
 * Supports pools (groups) stacked vertically.
 */
function singleSidedLayout(
  nodes: Node<MatchNodeData>[],
  poolCount: number,
  rounds: Map<number, Node<MatchNodeData>[]>,
  maxRound: number,
  roundWidth: number,
  verticalSpacing: number,
  groupTotalHeight: number,
  effectivePoolCount: number,
  matchesInPoolRound0: number
): BracketNode[] {
  const yByRoundByPool = new Map<number, Map<number, Map<number, number>>>();
  for (let poolIdx = 0; poolIdx < effectivePoolCount; poolIdx++) {
    const getRoundNodes = (r: number) => {
      const roundNodes = rounds.get(r)!;
      const matchesInPoolThisRound = Math.ceil(
        roundNodes.length / effectivePoolCount
      );
      const poolStart = poolIdx * matchesInPoolThisRound;
      const poolEnd = Math.min(
        poolStart + matchesInPoolThisRound,
        roundNodes.length
      );
      return roundNodes.slice(poolStart, poolEnd);
    };
    const yByRound = buildConvergingYPositions(rounds, maxRound, getRoundNodes);
    yByRoundByPool.set(poolIdx, yByRound);
  }

  const result: BracketNode[] = [];

  for (let poolIdx = 0; poolIdx < effectivePoolCount; poolIdx++) {
    result.push({
      id: `group-header-${poolIdx}`,
      type: "groupHeader",
      position: { x: 0, y: poolIdx * groupTotalHeight },
      data: { label: `Group ${poolIdx + 1}`, groupIndex: poolIdx },
      draggable: false,
      selectable: false,
    });
  }

  for (const n of nodes) {
    const roundNodes = rounds.get(n.data.round)!;
    const idx = roundNodes.findIndex((x) => x.id === n.id);
    const matchesInPoolThisRound = Math.ceil(
      roundNodes.length / effectivePoolCount
    );
    const poolIndex = Math.min(
      Math.floor(idx / matchesInPoolThisRound),
      effectivePoolCount - 1
    );
    const posInPool = idx - poolIndex * matchesInPoolThisRound;

    const yByRound = yByRoundByPool.get(poolIndex)!;
    const yLogical = yByRound.get(n.data.round)?.get(posInPool) ?? posInPool;
    const y =
      poolIndex * groupTotalHeight +
      HEADER_HEIGHT +
      HEADER_MATCH_GAP +
      yLogical * verticalSpacing;

    const x = n.data.round * roundWidth;

    const isFinals = n.data.round === maxRound;
    const nodeData = isFinals
      ? { ...n.data, isSingleSidedFinal: true }
      : n.data;

    result.push({ ...n, position: { x, y }, data: nodeData });
  }

  // Place the finals match at the vertical center of the whole bracket.
  // Compute bounding box from all nodes, then set finals position so its center aligns.
  const matchResults = result.filter(
    (r): r is Node<MatchNodeData> => r.type === "match"
  );
  const headerResults = result.filter((r) => r.type === "groupHeader");
  const finalsMatch = matchResults.find((r) => r.data.round === maxRound);
  if (finalsMatch && matchResults.length > 0) {
    const minY = Math.min(
      ...matchResults.map((r) => r.position.y),
      ...headerResults.map((r) => r.position.y)
    );
    const maxY = Math.max(
      ...matchResults.map((r) => r.position.y + NODE_HEIGHT),
      ...headerResults.map((r) => r.position.y + HEADER_HEIGHT)
    );
    const bracketCenterY = (minY + maxY) / 2;
    // Position finals so its vertical center is at bracketCenterY
    finalsMatch.position.y = bracketCenterY - NODE_HEIGHT / 2;
  }

  return result;
}

/**
 * Double sided (Japanese-style): participants on left and right, converge to center.
 * Single finals match at the center. No group headers; left and right halves mirror each other.
 */
function doubleSidedLayout(
  nodes: Node<MatchNodeData>[],
  rounds: Map<number, Node<MatchNodeData>[]>,
  maxRound: number,
  roundWidth: number,
  verticalSpacing: number
): BracketNode[] {
  const round0Count = rounds.get(0)?.length ?? 0;
  const halfCount = round0Count / 2;

  const leftRounds = new Map<number, Node<MatchNodeData>[]>();
  const rightRounds = new Map<number, Node<MatchNodeData>[]>();

  for (let r = 0; r <= maxRound; r++) {
    const roundNodes = rounds.get(r)!;
    const count = roundNodes.length;
    const half = count / 2;
    leftRounds.set(r, roundNodes.slice(0, half));
    rightRounds.set(r, roundNodes.slice(half, count));
  }

  const leftYByRound = buildConvergingYPositions(
    rounds,
    maxRound - 1,
    (r) => leftRounds.get(r) ?? []
  );
  const rightYByRound = buildConvergingYPositions(
    rounds,
    maxRound - 1,
    (r) => rightRounds.get(r) ?? []
  );

  const roundsToCenter = maxRound - 1;
  const centerX = roundsToCenter * roundWidth;

  const result: BracketNode[] = [];

  const leftRound0Count = leftRounds.get(0)?.length ?? 0;
  // Place finals at vertical center of the bracket (where both sides converge)
  const finalYOffset = (leftRound0Count - 1) / 2 * verticalSpacing;

  for (const n of nodes) {
    const roundNodes = rounds.get(n.data.round)!;
    const idx = roundNodes.findIndex((x) => x.id === n.id);
    const count = roundNodes.length;
    const half = count / 2;
    const isLeft = idx < half;
    const posInHalf = isLeft ? idx : idx - half;

    let y: number;
    if (n.data.round === maxRound) {
      y = finalYOffset;
    } else {
      const yByRound = isLeft ? leftYByRound : rightYByRound;
      const yLogical = yByRound.get(n.data.round)?.get(posInHalf) ?? posInHalf;
      y = yLogical * verticalSpacing;
    }

    let x: number;
    if (n.data.round === maxRound) {
      x = centerX;
    } else if (isLeft) {
      x = n.data.round * roundWidth;
    } else {
      x = centerX * 2 - n.data.round * roundWidth;
    }

    const nodeData = {
      ...n.data,
      isRightSide: !isLeft && n.data.round !== maxRound,
      isFinal: n.data.round === maxRound,
    };
    result.push({ ...n, position: { x, y }, data: nodeData });
  }

  // Center the entire bracket vertically so the finals match is at canvas center
  const matchResults = result.filter(
    (r): r is Node<MatchNodeData> => r.type === "match"
  );
  if (matchResults.length > 0) {
    const minY = Math.min(...matchResults.map((r) => r.position.y));
    const maxY = Math.max(
      ...matchResults.map((r) => r.position.y + NODE_HEIGHT)
    );
    const centerY = (minY + maxY) / 2;
    for (const r of result) {
      r.position.y -= centerY;
    }
  }

  return result;
}

function simpleLayout(
  nodes: Node<MatchNodeData>[],
  poolCount: number = 1,
  layoutMode: BracketLayoutMode = "single"
): BracketNode[] {
  const rounds = new Map<number, Node<MatchNodeData>[]>();
  for (const n of nodes) {
    const r = n.data.round;
    if (!rounds.has(r)) rounds.set(r, []);
    rounds.get(r)!.push(n);
  }
  for (const arr of rounds.values()) {
    arr.sort((a, b) => a.data.position - b.data.position);
  }

  const effectivePoolCount = Math.max(1, poolCount);
  const maxRound = Math.max(...rounds.keys(), 0);
  const round0Count = rounds.get(0)?.length ?? 0;
  const matchesInPoolRound0 = Math.ceil(round0Count / effectivePoolCount);

  const verticalSpacing = NODE_HEIGHT + MIN_NODE_GAP;
  const groupConvergingHeight =
    (matchesInPoolRound0 - 1) * verticalSpacing + NODE_HEIGHT;
  const groupTotalHeight =
    HEADER_HEIGHT + HEADER_MATCH_GAP + groupConvergingHeight + GROUP_GAP;
  const roundWidth = NODE_WIDTH + ROUND_GAP;

  if (layoutMode === "double") {
    return doubleSidedLayout(nodes, rounds, maxRound, roundWidth, verticalSpacing);
  }

  return singleSidedLayout(
    nodes,
    poolCount,
    rounds,
    maxRound,
    roundWidth,
    verticalSpacing,
    groupTotalHeight,
    effectivePoolCount,
    matchesInPoolRound0
  );
}
