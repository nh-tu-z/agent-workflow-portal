"use client";

import { memo, useCallback } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import {
  Bot,
  CheckCircle2,
  Flag,
  Loader2,
  Play,
  ShieldAlert,
  Split,
  Wrench,
} from "lucide-react";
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
    Tool: Wrench,
    Output: Flag,
  };

  const Icon = iconByType[data.nodeType] ?? Bot;
  const configuredToolName = data.config?.toolName;

  return (
    <div
      className={cn(
        "w-64 rounded-lg border bg-term-surface p-3.5 text-term-text shadow-lg shadow-black/50 transition-all duration-150",
        selected
          ? "border-phosphor ring-2 ring-emerald-500/30"
          : "border-term-control hover:border-phosphor/60",
        status === "Running" &&
          "border-yellow-400 ring-2 ring-yellow-400/30 shadow-yellow-500/10",
        status === "WaitingForApproval" &&
          "border-red-400 ring-2 ring-red-500/40 shadow-red-500/20",
        status === "Succeeded" && "border-phosphor-bright"
      )}
    >
      {data.nodeType !== "Trigger" && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-3 !w-3 !border-2 !border-term-bg !bg-phosphor-bright"
        />
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
              data.nodeType === "Trigger" &&
                "border-emerald-500/35 bg-emerald-500/15 text-phosphor-bright",
              data.nodeType === "Agent" &&
                "border-teal-400/35 bg-teal-400/15 text-tealSig",
              data.nodeType === "Condition" &&
                "border-yellow-400/35 bg-yellow-400/15 text-yellow-400",
              data.nodeType === "Tool" &&
                "border-cyan-400/35 bg-cyan-500/15 text-cyan-300",
              data.nodeType === "Output" &&
                "border-purple-400/35 bg-purple-500/15 text-purple-400"
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
              {data.nodeType}
            </p>
            <h4 className="truncate font-mono text-xs font-semibold text-term-bright">
              {data.label}
            </h4>
          </div>
        </div>

        {status === "Running" && (
          <Loader2
            aria-label="Node running"
            className="h-4 w-4 shrink-0 animate-spin text-yellow-400"
          />
        )}
        {status === "WaitingForApproval" && (
          <ShieldAlert
            aria-label="Node waiting for approval"
            className="h-4 w-4 shrink-0 animate-pulse text-red-400"
          />
        )}
        {status === "Succeeded" && (
          <CheckCircle2
            aria-label="Node succeeded"
            className="h-4 w-4 shrink-0 text-phosphor-bright"
          />
        )}
      </div>

      {data.nodeType === "Tool" && configuredToolName && (
        <div className="mt-2 flex items-center justify-between rounded border border-cyan-500/30 bg-cyan-950/20 px-2 py-1 font-mono text-[11px] text-cyan-300">
          <span className="truncate">{configuredToolName}</span>
          <span className="ml-1 shrink-0 text-[10px] text-term-muted">
            &lt;25k tok
          </span>
        </div>
      )}

      {data.promptTemplate && (
        <div className="mt-2.5 rounded-sm border border-term-border bg-term-void px-2.5 py-1.5">
          <p className="line-clamp-2 font-mono text-xs leading-relaxed text-term-silver">
            {data.promptTemplate}
          </p>
        </div>
      )}

      {telemetry && telemetry.status !== "Idle" && (
        <div className="mt-2.5 border-t border-term-border pt-2">
          <div className="flex items-center justify-between font-mono text-xs tabular-nums text-term-muted">
            <span
              className={cn(
                status === "WaitingForApproval" && "font-bold text-red-400"
              )}
            >
              {status === "WaitingForApproval"
                ? "WAITING_HITL_APPROVAL"
                : "LIVE_TELEMETRY"}
            </span>
            <span>{formatDuration(telemetry.durationMs)}</span>
          </div>
          {telemetry.outputText && (
            <p className="mt-1 line-clamp-2 font-mono text-xs leading-relaxed text-phosphor-soft">
              {telemetry.outputText}
            </p>
          )}
        </div>
      )}

      {data.nodeType !== "Output" && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-3 !w-3 !border-2 !border-term-bg !bg-tealSig"
        />
      )}
    </div>
  );
}

export const StudioCustomNode = memo(StudioCustomNodeComponent);
