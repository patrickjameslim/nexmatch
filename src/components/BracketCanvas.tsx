"use client";

import {
  useEffect,
  useState,
  useCallback,
  useImperativeHandle,
  useRef,
} from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Node,
  type Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import type { MatchNodeData } from "./MatchNode";
import { bracketNodeTypes } from "./bracket-node-types";
import {
  convertBracketToFlow,
  layoutWithElk,
  type BracketNode,
  type BracketLayoutMode,
} from "~/lib/bracket-to-flow";
import type { Match, Participant } from "~/lib/bracket-generator";
import { Button } from "./ui/button";

export interface BracketCanvasFocusHandle {
  focusOnNode: (nodeId: string) => void;
}

interface BracketCanvasProps {
  matches: Match[];
  participants: Participant[];
  poolCount?: number;
  focusRef?: React.RefObject<BracketCanvasFocusHandle | null>;
}

function FocusController({
  focusRef,
}: {
  focusRef?: React.RefObject<BracketCanvasFocusHandle | null>;
}) {
  const { fitView, getNode } = useReactFlow();

  useImperativeHandle(
    focusRef,
    () => ({
      focusOnNode(nodeId: string) {
        const node = getNode(nodeId);
        if (!node) return;
        fitView({
          nodes: [{ id: nodeId }],
          duration: 400,
          padding: 0.2,
        });
      },
    }),
    [fitView, getNode]
  );

  return null;
}

function LayoutModeToggle({
  layoutMode,
  onLayoutModeChange,
  onApplyLayout,
}: {
  layoutMode: BracketLayoutMode;
  onLayoutModeChange: (mode: BracketLayoutMode) => void;
  onApplyLayout: (mode: BracketLayoutMode) => Promise<void>;
}) {
  const { fitView } = useReactFlow();
  const [isApplying, setIsApplying] = useState(false);

  const handleModeChange = useCallback(
    async (mode: BracketLayoutMode) => {
      if (mode === layoutMode) return;
      setIsApplying(true);
      try {
        onLayoutModeChange(mode);
        await onApplyLayout(mode);
        fitView({ duration: 300 });
      } finally {
        setIsApplying(false);
      }
    },
    [layoutMode, onLayoutModeChange, onApplyLayout, fitView]
  );

  return (
    <Panel position="top-right" className="flex gap-2">
      <Button
        type="button"
        variant={layoutMode === "single" ? "default" : "outline"}
        size="sm"
        onClick={() => handleModeChange("single")}
        disabled={isApplying}
      >
        Single sided
      </Button>
      <Button
        type="button"
        variant={layoutMode === "double" ? "default" : "outline"}
        size="sm"
        onClick={() => handleModeChange("double")}
        disabled={isApplying}
      >
        Double sided
      </Button>
    </Panel>
  );
}

export function BracketCanvas({
  matches,
  participants,
  poolCount = 1,
  focusRef,
}: BracketCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<BracketNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [isLayouting, setIsLayouting] = useState(true);
  const [layoutMode, setLayoutMode] = useState<BracketLayoutMode>("single");
  const undoPositionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const isApplyingLayoutRef = useRef(false);

  const applyLayout = useCallback(
    async (mode: BracketLayoutMode = layoutMode) => {
      if (matches.length === 0) {
        setNodes([]);
        setEdges([]);
        setIsLayouting(false);
        return;
      }

      isApplyingLayoutRef.current = true;
      const { nodes: flowNodes, edges: flowEdges } = convertBracketToFlow(
        matches,
        participants
      );
      setEdges(flowEdges);

      try {
        const { nodes: laidOutNodes, edges: laidOutEdges } = await layoutWithElk(
          flowNodes,
          flowEdges,
          poolCount,
          mode
        );
        setNodes(laidOutNodes);
        setEdges(laidOutEdges);
      } catch {
        setNodes(flowNodes);
      } finally {
        setIsLayouting(false);
        isApplyingLayoutRef.current = false;
      }
    },
    [matches, participants, poolCount, layoutMode, setNodes, setEdges]
  );

  useEffect(() => {
    setIsLayouting(true);
    applyLayout(layoutMode);
  }, [matches, participants, poolCount]);

  const handleNodeDragStart = useCallback(
    (_: React.MouseEvent, _node: Node | undefined, nodes: Node<BracketNode>[]) => {
      if (isApplyingLayoutRef.current) return;
      undoPositionsRef.current = new Map(
        nodes.map((n) => [n.id, { x: n.position.x, y: n.position.y }])
      );
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        const target = e.target as HTMLElement;
        if (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        const prev = undoPositionsRef.current;
        if (prev.size === 0) return;
        setNodes((current) =>
          current.map((n) => {
            const pos = prev.get(n.id);
            if (pos) return { ...n, position: pos };
            return n;
          })
        );
        undoPositionsRef.current = new Map();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setNodes]);

  return (
    <div className="h-full w-full min-h-0">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStart={handleNodeDragStart}
        nodeTypes={bracketNodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        nodesDraggable
      >
        <FocusController focusRef={focusRef} />
        <LayoutModeToggle
          layoutMode={layoutMode}
          onLayoutModeChange={setLayoutMode}
          onApplyLayout={applyLayout}
        />
        <Background />
        <Controls />
        <MiniMap />
        {isLayouting && (
          <Panel position="top-center" className="rounded bg-white/90 px-4 py-2 text-sm dark:bg-gray-900/90">
            Laying out bracket…
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
