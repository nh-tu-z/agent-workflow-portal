"use client";

import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  useResolveStepApprovalMutation,
  useWorkflowRunsListQuery,
} from "../api/execution-queries";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { formatDateTime, formatDuration } from "@/shared/lib/utils";

export function ExecutionsHistoryView() {
  const { data: runs = [], isLoading } = useWorkflowRunsListQuery();
  const resolveApproval = useResolveStepApprovalMutation();

  return (
    <div className="space-y-6">
      <header className="border-b border-term-border pb-5">
        <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
          Workflow Execution Runs &amp; Telemetry
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-term-muted">
          Inspect historical DAG runs, step-level agent &amp; MCP tool outputs,
          &lt;25k token pagination metrics, and HITL approval gates.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Card
              key={i}
              aria-busy="true"
              className="h-32 animate-pulse bg-term-surface/60"
            />
          ))}
        </div>
      ) : runs.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-md border border-term-control bg-term-elevated text-term-muted">
            <Activity className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-mono text-base font-semibold text-term-bright">
            No Workflow Runs Recorded Yet
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-term-muted">
            Open any workflow in the Visual Workflow Studio and click
            &ldquo;Trigger Live Run&rdquo; to execute the DAG and stream
            real-time SSE telemetry.
          </p>
          <Link href="/workflows" className="mt-4">
            <Button size="sm" variant="outline">
              <span>Browse Workflow DAGs</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {runs.map((run) => (
            <Card key={run.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-term-border pb-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-mono text-base font-semibold text-term-bright">
                      {run.workflowName}
                    </h2>
                    <Badge
                      variant={
                        run.status === "Succeeded"
                          ? "success"
                          : run.status === "WaitingForApproval"
                          ? "danger"
                          : run.status === "Running"
                          ? "warning"
                          : run.status === "Failed"
                          ? "danger"
                          : "default"
                      }
                    >
                      {run.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="mt-1 break-all font-mono text-xs tabular-nums text-term-muted">
                    RUN_ID: {run.id} • Triggered by {run.triggeredBy} at{" "}
                    {formatDateTime(run.createdAtUtc)}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {run.steps.map((step) => (
                  <div
                    key={step.nodeId}
                    className="flex flex-col justify-between rounded-md border border-term-border bg-term-void p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs font-semibold text-term-text">
                          {step.nodeLabel}
                        </span>
                        {step.status === "Succeeded" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-phosphor-bright" />
                        ) : step.status === "WaitingForApproval" ? (
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0 animate-pulse text-red-400" />
                        ) : step.status === "Failed" ? (
                          <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
                        )}
                      </div>

                      {step.toolName && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          <Badge variant="info">{step.toolName}</Badge>
                          {step.toolCategory && (
                            <Badge variant="default">{step.toolCategory}</Badge>
                          )}
                          {step.toolRiskLevel && (
                            <Badge
                              variant={
                                step.toolRiskLevel === "High"
                                  ? "danger"
                                  : step.toolRiskLevel === "Medium"
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {step.toolRiskLevel}
                            </Badge>
                          )}
                          {step.isOutputTruncated && (
                            <Badge variant="warning">&lt;25K PAGINATED</Badge>
                          )}
                        </div>
                      )}

                      <p className="mt-1.5 line-clamp-2 font-mono text-xs leading-relaxed text-term-muted">
                        {step.outputSnapshot || "Processing..."}
                      </p>

                      {step.status === "WaitingForApproval" && (
                        <div className="mt-2.5 flex items-center gap-1.5 border-t border-red-500/30 pt-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              resolveApproval.mutate({
                                runId: run.id,
                                nodeId: step.nodeId,
                                approved: true,
                                comment: "Approved from Executions History",
                              })
                            }
                            disabled={resolveApproval.isPending}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              resolveApproval.mutate({
                                runId: run.id,
                                nodeId: step.nodeId,
                                approved: false,
                                comment: "Rejected from Executions History",
                              })
                            }
                            disabled={resolveApproval.isPending}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-term-border pt-2 font-mono text-xs tabular-nums text-term-muted">
                      <span>{formatDuration(step.durationMs)}</span>
                      <span>
                        {step.promptTokens + step.completionTokens} tok
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {run.finalOutput && (
                <div className="rounded-md border border-emerald-500/25 bg-emerald-950/20 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-phosphor-soft">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>FINAL_SYNTHESIZED_ARTIFACT</span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-term-text">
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
