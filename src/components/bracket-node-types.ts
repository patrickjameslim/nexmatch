import type { NodeTypes } from "reactflow";
import { MatchNode } from "./MatchNode";
import { GroupHeaderNode } from "./GroupHeaderNode";

export const bracketNodeTypes: NodeTypes = {
  match: MatchNode,
  groupHeader: GroupHeaderNode,
};
