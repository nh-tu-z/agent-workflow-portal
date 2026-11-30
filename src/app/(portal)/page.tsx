"use client";

import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bot,
  GitBranch,
  RefreshCw,
  ServerCrash,
  ShieldCheck,
} from "lucide-react";
import { useAgentsListQuery } from "@/features/agents/api/agent-queries";
import { useWorkflowsListQuery } from "@/features/workflows/api/workflow-queries";
import { useWorkflowRunsListQuery } from "@/features/executions/api/execution-queries";
import { useActiveAgentConfigQuery } from "@/features/agent-config/api/agent-config-queries";
import { ActiveAgentUsageOverviewCard } from "@/features/agent-config/components/active-agent-usage-overview-card";
import { AccountTokenUsageOverviewCard } from "@/features/agent-config/components/account-token-usage-overview-card";
import { env } from "@/shared/config/env";
import { toast } from "@/shared/stores/use-toast-store";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

function formatPlainProviderError(rawMessage?: string | null): string | null {
  if (!rawMessage) return null;
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes("the operation was canceled") ||
    lower.includes("task was canceled") ||
    lower.includes("timed out") ||
    lower.includes("timeout")
  ) {
    if (lower.includes("google cloud code api")) {
      return "Timed out reaching Google Cloud Code API";
    }
    return "Connection test timed out";
  }
  return rawMessage;
}

export default function PortalDashboardPage() {
  const {
    data: agents,
    isLoading: isAgentsLoading,
    isError: isAgentsError,
    refetch: refetchAgents,
    isFetching: isAgentsFetching,
  } = useAgentsListQuery();
  const {
    data: workflows,
    isLoading: isWorkflowsLoading,
    isError: isWorkflowsError,
    refetch: refetchWorkflows,
    isFetching: isWorkflowsFetching,
  } = useWorkflowsListQuery();
  const {
    data: runs,
    isLoading: isRunsLoading,
    isError: isRunsError,
    refetch: refetchRuns,
    isFetching: isRunsFetching,
  } = useWorkflowRunsListQuery();
  const {
    data: activeConfig,
    isLoading: isConfigLoading,
    isError: isConfigError,
    refetch: refetchConfig,
    isFetching: isConfigFetching,
  } = useActiveAgentConfigQuery();

  const isOrchestratorOffline =
    isAgentsError || isWorkflowsError || isRunsError || isConfigError;
  const isRetryingAll =
    isAgentsFetching ||
    isWorkflowsFetching ||
    isRunsFetching ||
    isConfigFetching;

  const orchestratorHost = env.NEXT_PUBLIC_API_BASE_URL.replace(
    /^https?:\/\//,
    ""
  );

  const handleRetryOrchestrator = async () => {
    const results = await Promise.all([
      refetchAgents(),
      refetchWorkflows(),
      refetchRuns(),
      refetchConfig(),
    ]);

    const firstError = results.find((r) => r.isError)?.error;
    if (firstError) {
      toast.apiError(firstError, `Orchestrator Offline (${orchestratorHost})`);
    } else {
      toast.success("Orchestrator Reconnected", {
        description: `Live telemetry restored from ${orchestratorHost}.`,
        code: "ONLINE",
      });
    }
  };

  const resolvedAgents = agents ?? [];
  const resolvedWorkflows = workflows ?? [];
  const resolvedRuns = runs ?? [];

  const primaryWorkflowId =
    resolvedWorkflows[0]?.id ?? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

  return (
    <div className="space-y-8">
      {/* Control Plane Header — heading leads without kicker eyebrow */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-6">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
              Agent Workflow Control Plane
            </h1>
          </div>
        </div>

        <Link href={`/workflows/${primaryWorkflowId}/studio`}>
          <Button>
            <span>Launch Visual Studio</span>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </header>

      {/* Explicit Backend Connectivity Alert Banner */}
      {isOrchestratorOffline && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-red-500/40 bg-red-950/25 px-4 py-3.5"
        >
          <div className="flex items-start gap-3">
            <ServerCrash className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-sm font-semibold text-red-200">
                  Orchestrator Offline ({orchestratorHost})
                </p>
                <Badge variant="danger">BACKEND_UNREACHABLE</Badge>
              </div>
              <p className="text-xs leading-relaxed text-red-200/80 text-pretty">
                Unable to reach the .NET Orchestrator backend at{" "}
                <code className="rounded-sm border border-red-500/30 bg-term-void px-1.5 py-0.5 font-mono text-red-200">
                  {env.NEXT_PUBLIC_API_BASE_URL}
                </code>
                . Live telemetry counts are paused instead of showing fallback
                mock values.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetryOrchestrator}
            disabled={isRetryingAll}
            className="border-red-500/40 text-red-200 hover:bg-red-500/15"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                isRetryingAll && "animate-spin motion-reduce:animate-none"
              )}
            />
            <span>{isRetryingAll ? "Retrying..." : "Retry"}</span>
          </Button>
        </div>
      )}

      {/* Unified Instrument Telemetry Strip */}
      <section aria-label="Control plane metrics">
        <div className="grid gap-px overflow-hidden rounded-lg border border-term-border bg-term-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Registered Agents
              </span>
              <Bot className="h-4 w-4 text-phosphor-bright" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {isAgentsLoading ? "…" : isAgentsError ? "—" : resolvedAgents.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted text-pretty">
              {isAgentsError
                ? `Offline (${orchestratorHost})`
                : "Multi-provider specialists (OpenAI, Anthropic, Google)"}
            </p>
          </div>

          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Active Workflow DAGs
              </span>
              <GitBranch className="h-4 w-4 text-tealSig" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {isWorkflowsLoading
                ? "…"
                : isWorkflowsError
                ? "—"
                : resolvedWorkflows.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted text-pretty">
              {isWorkflowsError
                ? `Offline (${orchestratorHost})`
                : "Cycle-checked topological execution graphs"}
            </p>
          </div>

          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Execution Runs
              </span>
              <Activity className="h-4 w-4 text-term-silver" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {isRunsLoading ? "…" : isRunsError ? "—" : resolvedRuns.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted text-pretty">
              {isRunsError
                ? `Offline (${orchestratorHost})`
                : "Real-time producer-consumer channel worker"}
            </p>
          </div>

          {/* Replaced KPI slot 4 with live Orchestrator API / Provider status */}
          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Provider Status
              </span>
              <ShieldCheck className="h-4 w-4 text-term-silver" />
            </div>
            {isConfigLoading ? (
              <p className="mt-3 font-mono text-base font-semibold tracking-tight text-term-muted">
                Loading…
              </p>
            ) : isConfigError ? (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="danger">ORCHESTRATOR OFFLINE</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-term-muted text-pretty">
                  Unreachable at {orchestratorHost}
                </p>
              </>
            ) : activeConfig ? (
              <>
                <p className="mt-3 font-mono text-base font-semibold tracking-tight text-term-bright">
                  {activeConfig.providerType} –{" "}
                  <Badge
                    variant={
                      activeConfig.connectionStatus === "Connected"
                        ? "success"
                        : activeConfig.connectionStatus === "Failed"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {activeConfig.connectionStatus.toUpperCase()}
                  </Badge>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-term-muted text-pretty">
                  {activeConfig.lastErrorMessage
                    ? formatPlainProviderError(activeConfig.lastErrorMessage)
                    : "Orchestrator connection operational"}
                </p>
              </>
            ) : (
              <p className="mt-3 font-mono text-base font-semibold tracking-tight text-term-muted">
                No Provider Configured
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Connected AI Agent Subscription Usage & Quota Limits Section */}
      <ActiveAgentUsageOverviewCard />

      {/* Aggregated Account Token Telemetry (Token In, Cached Token, Token Out) Section */}
      <AccountTokenUsageOverviewCard />

      {/* Operational Sections: Quick-Launch Workflows & Recent Execution Runs */}
      <section aria-label="Operational utilities" className="grid gap-6 lg:grid-cols-2">
        {/* Quick‑Launch Workflows */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-term-border pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
                <GitBranch className="h-4 w-4" />
              </div>
              <h2 className="font-mono text-sm font-semibold text-term-bright">
                Quick‑Launch Workflows
              </h2>
            </div>
            <Link href="/workflows">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>

          {isWorkflowsLoading ? (
            <p
              role="status"
              aria-busy="true"
              className="font-mono text-xs text-term-muted"
            >
              Loading workflow DAGs…
            </p>
          ) : isWorkflowsError ? (
            <p className="text-xs text-red-300 text-pretty">
              Orchestrator Offline ({orchestratorHost}). Unable to load workflows.
            </p>
          ) : resolvedWorkflows.length === 0 ? (
            <p className="text-xs text-term-muted">
              No workflows created yet. Click “Create Workflow” in the Workflows page to get started.
            </p>
          ) : (
            <ul className="space-y-2">
              {resolvedWorkflows.slice(0, 4).map((wf) => (
                <li
                  key={wf.id}
                  className="flex items-center justify-between rounded-md border border-term-border bg-term-void p-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-medium text-term-bright">
                      {wf.name}
                    </p>
                    <p className="font-mono text-xs text-term-muted">
                      {wf.nodeCount} nodes · {wf.edgeCount} edges
                    </p>
                  </div>
                  <Link href={`/workflows/${wf.id}/studio`}>
                    <Button variant="default" size="sm">
                      Open
                    </Button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent Execution Runs */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-term-border pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-teal-400/35 bg-teal-400/10 text-tealSig">
                <Activity className="h-4 w-4" />
              </div>
              <h2 className="font-mono text-sm font-semibold text-term-bright">
                Recent Execution Runs
              </h2>
            </div>
            <Link href="/executions">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>

          {isRunsLoading ? (
            <p
              role="status"
              aria-busy="true"
              className="font-mono text-xs text-term-muted"
            >
              Loading recent execution runs…
            </p>
          ) : isRunsError ? (
            <p className="text-xs text-red-300 text-pretty">
              Orchestrator Offline ({orchestratorHost}). Unable to load execution runs.
            </p>
          ) : resolvedRuns.length === 0 ? (
            <p className="text-xs text-term-muted">
              No execution runs recorded yet. Launch a workflow to see live telemetry here.
            </p>
          ) : (
            <ul className="space-y-2">
              {resolvedRuns.slice(0, 5).map((run) => {
                const durationMs =
                  run.startedAtUtc && run.completedAtUtc
                    ? new Date(run.completedAtUtc).getTime() -
                      new Date(run.startedAtUtc).getTime()
                    : null;
                const durationSec = durationMs ? Math.round(durationMs / 1000) : null;
                return (
                  <li
                    key={run.id}
                    className="flex items-center justify-between rounded-md border border-term-border bg-term-void p-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-term-bright">
                        {run.workflowName}
                      </p>
                      <p className="font-mono text-xs text-term-muted">
                        Status:{" "}
                        <Badge
                          variant={
                            run.status === "Succeeded"
                              ? "success"
                              : run.status === "Failed"
                              ? "danger"
                              : run.status === "Running"
                              ? "warning"
                              : "default"
                          }
                        >
                          {run.status}
                        </Badge>
                        {durationSec !== null && ` · ${durationSec}s`}
                      </p>
                    </div>
                    <Link href={`/executions/${run.id}`}>
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}

