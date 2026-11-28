"use client";

import { memo, useCallback } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Bot, CheckCircle2, Flag, Loader2, Play, Split } from "lucide-react";
import {
  useWorkflowStudioStore,
  type StudioNodeData,
} from "../../store/use-workflow-studio-store";
import { cn, formatDuration } from "@/shared/lib/utils";

function StudioCustomNodeComponent({
  id,
  data,
  selected,
}: NodeProps<Node<StudioNodeData>>) {
  // Atomic selector: re-renders ONLY when this specific node's telemetry changes
  const telemetry = useWorkflowStudioStore(
    useCallback((s) => s.nodeTelemetry[id], [id])
  );

  const status = telemetry?.status ?? "Idle";

  const iconByType = {
    Trigger: Play,
    Agent: Bot,
    Condition: Split,
    Tool: Bot,
    Output: Flag,
  };

  const Icon = iconByType[data.nodeType] ?? Bot;

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-slate-900/95 p-3.5 text-slate-100 shadow-lg transition-all",
        selected
          ? "border-blue-500 ring-2 ring-blue-500/30"
          : "border-slate-700/90",
        status === "Running" &&
          "border-amber-400 ring-2 ring-amber-400/30 shadow-amber-500/10",
        status === "Succeeded" && "border-emerald-500/80"
      )}
    >
      {data.nodeType !== "Trigger" && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-3 !w-3 !border-2 !border-slate-950 !bg-blue-400"
        />
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg text-xs",
              data.nodeType === "Trigger" && "bg-emerald-500/15 text-emerald-400",
              data.nodeType === "Agent" && "bg-blue-500/15 text-blue-400",
              data.nodeType === "Condition" && "bg-amber-500/15 text-amber-400",
              data.nodeType === "Output" && "bg-purple-500/15 text-purple-400"
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {data.nodeType}
            </p>
            <h4 className="text-xs font-semibold text-white">{data.label}</h4>
          </div>
        </div>

        {status === "Running" && (
          <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
        )}
        {status === "Succeeded" && (
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        )}
      </div>

      {data.promptTemplate && (
        <p className="mt-2 line-clamp-2 rounded bg-slate-950/80 px-2 py-1.5 font-mono text-[11px] text-slate-300">
          {data.promptTemplate}
        </p>
      )}

      {telemetry && telemetry.status !== "Idle" && (
        <div className="mt-2.5 border-t border-slate-800 pt-2">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Live Telemetry</span>
            <span>{formatDuration(telemetry.durationMs)}</span>
          </div>
          {telemetry.outputText && (
            <p className="mt-1 line-clamp-2 font-mono text-[10px] text-emerald-300">
              {telemetry.outputText}
            </p>
          )}
        </div>
      )}

      {data.nodeType !== "Output" && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-3 !w-3 !border-2 !border-slate-950 !bg-indigo-400"
        />
      )}
    </div>
  );
}

export const StudioCustomNode = memo(StudioCustomNodeComponent);
