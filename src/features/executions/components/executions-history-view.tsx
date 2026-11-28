"use client";

import { Activity, CheckCircle2, Clock, Terminal, XCircle } from "lucide-react";
import { useWorkflowRunsListQuery } from "../api/execution-queries";
import { Badge, Card } from "@/shared/ui/primitives";
import { formatDateTime, formatDuration } from "@/shared/lib/utils";

export function ExecutionsHistoryView() {
  const { data: runs = [], isLoading } = useWorkflowRunsListQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Workflow Execution Runs & Telemetry
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect historical DAG runs, step-level agent outputs, token metrics, and execution latency.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Card key={i} className="h-32 animate-pulse bg-slate-900/40" />
          ))}
        </div>
      ) : runs.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <Activity className="h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-base font-semibold text-white">
            No Workflow Runs Recorded Yet
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Open any workflow in the Visual Workflow Studio and click &ldquo;Trigger Live Run&rdquo; to execute the DAG and stream real-time SSE telemetry.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {runs.map((run) => (
            <Card key={run.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-white">
                      {run.workflowName}
                    </h3>
                    <Badge
                      variant={
                        run.status === "Succeeded"
                          ? "success"
                          : run.status === "Running"
                          ? "warning"
                          : run.status === "Failed"
                          ? "danger"
                          : "default"
                      }
                    >
                      {run.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-slate-400">
                    Run ID: {run.id} • Triggered by {run.triggeredBy} at{" "}
                    {formatDateTime(run.createdAtUtc)}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {run.steps.map((step) => (
                  <div
                    key={step.nodeId}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        {step.nodeLabel}
                      </span>
                      {step.status === "Succeeded" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : step.status === "Failed" ? (
                        <XCircle className="h-3.5 w-3.5 text-rose-400" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 font-mono text-[11px] text-slate-400">
                      {step.outputSnapshot || "Processing..."}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                      <span>{formatDuration(step.durationMs)}</span>
                      <span>
                        {step.promptTokens + step.completionTokens} tokens
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {run.finalOutput && (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/10 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Final Synthesized Artifact</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-200">
                    {run.finalOutput}
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
