import { memo } from "react";
import type { NodeProps } from "reactflow";

export interface GroupHeaderNodeData {
  label: string;
  groupIndex: number;
}

function GroupHeaderNodeComponent({ data }: NodeProps<GroupHeaderNodeData>) {
  return (
    <div
      className="select-none rounded-md border-2 border-primary/50 bg-primary/10 px-4 py-3 text-3xl font-bold text-primary dark:bg-primary/20"
      style={{ minWidth: 120 }}
    >
      {data.label}
    </div>
  );
}

export const GroupHeaderNode = memo(GroupHeaderNodeComponent);
