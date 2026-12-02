"use client";

import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Gauge,
  Loader2,
  PlugZap,
  RefreshCw,
  ServerCrash,
  Settings2,
} from "lucide-react";
import {
  useActiveAgentConfigQuery,
  useActiveAgentUsageQuery,
  useRefreshActiveAgentUsageMutation,
  useTestSavedAgentConnectionMutation,
} from "../api/agent-config-queries";
import { ApiClientError } from "@/shared/api/client";
import { formatPlainErrorMessage } from "@/shared/api/format-api-error";
import { env } from "@/shared/config/env";
import { toast } from "@/shared/stores/use-toast-store";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { cn } from "@/shared/lib/utils";

function formatPlainConnectionError(rawMessage?: string | null): string {
  if (!rawMessage) {
    return "Connect your Google Antigravity account in AI Agent Config and run Test Connection to view live model quota limits here.";
  }

  const formatted = formatPlainErrorMessage(rawMessage);
  if (formatted !== rawMessage.trim()) {
    return formatted;
  }

  return `Last connection test failed: ${formatted}`;
}

function extractProblemDetail(error: unknown): string | null {
  if (error instanceof ApiClientError) {
    return formatPlainErrorMessage(error.detail || error.message);
  }
  if (error instanceof Error && error.message) {
    return formatPlainErrorMessage(error.message);
  }
  return null;
}

function formatRelativeResetTime(resetTimeUtc?: string | null): string {
  if (!resetTimeUtc) return "Rolling window";
  const resetDate = new Date(resetTimeUtc);
  const now = new Date();
  const diffMs = resetDate.getTime() - now.getTime();
  const formattedClock = resetDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffMs <= 0) {
    return `Reset due (${formattedClock})`;
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `Resets in ${hours}h ${minutes}m (${formattedClock})`;
  }
  return `Resets in ${minutes}m (${formattedClock})`;
}

export function ActiveAgentUsageOverviewCard() {
  const {
    data: activeConfig,
    isLoading: isConfigLoading,
    isError: isConfigError,
    error: configError,
    refetch: refetchConfig,
    isFetching: isConfigFetching,
  } = useActiveAgentConfigQuery();

  const isConnected = activeConfig?.connectionStatus === "Connected";

  const {
    data: usageSummary,
    isLoading: isUsageLoading,
    isError: isUsageError,
    error: usageError,
  } = useActiveAgentUsageQuery({
    enabled: Boolean(activeConfig) && isConnected,
  });

  const refreshUsage = useRefreshActiveAgentUsageMutation();
  const testSavedConnection = useTestSavedAgentConnectionMutation();
  const orchestratorHost = env.NEXT_PUBLIC_API_BASE_URL.replace(
    /^https?:\/\//,
    ""
  );

  const handleRetrySavedConnection = (configId: string) => {
    testSavedConnection.mutate(configId, {
      onSuccess: (res) => {
        if (res.isConnected) {
          toast.success("AI Agent Connected", {
            description: res.message,
            code: "CONNECTED",
          });
        } else {
          toast.error("Connection Test Failed", {
            description: formatPlainErrorMessage(res.message),
            code: "CONNECTION_FAILED",
          });
        }
      },
    });
  };

  if (isConfigLoading) {
    return (
      <Card
        role="status"
        aria-busy="true"
        aria-label="Loading active agent subscription status"
        className="flex h-44 items-center justify-center bg-term-surface/60"
      >
        <div className="flex items-center gap-2.5 font-mono text-xs text-term-muted">
          <Loader2 className="h-4 w-4 animate-spin text-phosphor-bright motion-reduce:animate-none" />
          <span>Syncing live model quotas...</span>
        </div>
      </Card>
    );
  }

  // State 0: Orchestrator Backend Unreachable (distinct from NO_AGENT_CONNECTED)
  if (isConfigError) {
    const configProblemDetail = extractProblemDetail(configError);
    return (
      <Card
        role="alert"
        className="border-red-500/40 bg-term-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-red-500/35 bg-red-500/10 text-red-400">
              <ServerCrash className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-base font-semibold text-term-bright">
                  AI Agent Subscription Usage &amp; Quota Limits
                </h2>
                <Badge variant="danger">
                  ORCHESTRATOR OFFLINE ({orchestratorHost})
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-term-muted text-pretty">
                Cannot reach the .NET Orchestrator API at{" "}
                <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-term-text">
                  {env.NEXT_PUBLIC_API_BASE_URL}
                </code>{" "}
                to inspect active AI agent credentials or model quota telemetry.
                {configProblemDetail ? ` (${configProblemDetail})` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetchConfig()}
              disabled={isConfigFetching}
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  isConfigFetching && "animate-spin motion-reduce:animate-none"
                )}
              />
              <span>Retry Connection</span>
            </Button>
            <Link href="/agent-config">
              <Button variant="ghost" size="sm">
                <Settings2 className="h-3.5 w-3.5" />
                <span>Configure AI Agent</span>
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  // State 1: No AI Agent Account configured or not yet tested/connected
  if (!activeConfig || !isConnected) {
    const isFailed = activeConfig?.connectionStatus === "Failed";
    const isRetryingConnection =
      testSavedConnection.isPending || isConfigFetching;

    return (
      <Card
        className={cn(
          "bg-term-surface",
          isFailed ? "border-red-500/35" : "border-emerald-500/35"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-md border",
                isFailed
                  ? "border-red-500/35 bg-red-500/10 text-red-400"
                  : "border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright"
              )}
            >
              <PlugZap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-base font-semibold text-term-bright">
                  AI Agent Subscription Usage &amp; Quota Limits
                </h2>
                <Badge variant={isFailed ? "danger" : "warning"}>
                  {activeConfig
                    ? `STATUS: ${activeConfig.connectionStatus.toUpperCase()}`
                    : "NO_AGENT_CONNECTED"}
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-term-muted text-pretty">
                {formatPlainConnectionError(activeConfig?.lastErrorMessage)}
              </p>
              {testSavedConnection.isError && (
                <p
                  role="alert"
                  className="mt-1.5 font-mono text-xs text-red-300 text-pretty"
                >
                  {extractProblemDetail(testSavedConnection.error) ??
                    "Retry connection request failed."}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeConfig && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleRetrySavedConnection(activeConfig.id)}
                disabled={isRetryingConnection}
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5",
                    isRetryingConnection &&
                      "animate-spin motion-reduce:animate-none"
                  )}
                />
                <span>
                  {testSavedConnection.isPending
                    ? "Retrying..."
                    : "Retry Connection"}
                </span>
              </Button>
            )}
            <Link href="/agent-config">
              <Button variant="default" size="sm">
                <Settings2 className="h-4 w-4" />
                <span>
                  {activeConfig
                    ? "Test & Fix Connection"
                    : "Configure AI Agent"}
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  const usageProblemDetail = extractProblemDetail(
    refreshUsage.error ?? usageError
  );

  // State 2: Connected -> Display live model usage limits from Antigravity Cloud Code API
  return (
    <Card className="space-y-5 border-emerald-500/35 bg-term-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-term-border pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
            <Gauge className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-base font-semibold text-term-bright">
                {activeConfig.displayName} — Usage Limits
              </h2>
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" />
                <span>{activeConfig.providerType} CONNECTED</span>
              </Badge>
              {activeConfig.providerType === "Antigravity" && (
                <Badge variant="default" className="font-mono">
                  {(usageSummary?.connectionMode ?? activeConfig.connectionMode) ===
                  "AgyCli"
                    ? "AGY_CLI"
                    : "DIRECT_API"}
                </Badge>
              )}
              {usageSummary?.accountEmail && (
                <Badge variant="info" className="font-mono">
                  {usageSummary.accountEmail}
                </Badge>
              )}
              {usageSummary && (
                <Badge variant="info" className="tabular-nums">
                  {usageSummary.availableModelsCount}/
                  {usageSummary.totalModelsCount} MODELS
                </Badge>
              )}
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-term-muted">
              <span>Source:</span>
              <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-xs text-term-text">
                {usageSummary?.credentialLocation ||
                  activeConfig.credentialSource}
              </code>
              {usageSummary?.lastSyncedAtUtc && (
                <span className="font-mono tabular-nums text-term-muted">
                  Synced{" "}
                  {new Date(usageSummary.lastSyncedAtUtc).toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refreshUsage.mutate()}
            disabled={refreshUsage.isPending || isUsageLoading}
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                (refreshUsage.isPending || isUsageLoading) &&
                  "animate-spin motion-reduce:animate-none"
              )}
            />
            <span>Refresh Quota</span>
          </Button>
          <Link href="/agent-config">
            <Button variant="ghost" size="sm">
              <Settings2 className="h-3.5 w-3.5" />
              <span>Config</span>
            </Button>
          </Link>
        </div>
      </div>

      {isUsageLoading ? (
        <div
          role="status"
          aria-busy="true"
          aria-live="polite"
          className="space-y-3"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-term-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-phosphor-bright motion-reduce:animate-none" />
            <span>Syncing live model quotas...</span>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex h-28 flex-col justify-between rounded-md border border-term-border bg-term-void p-3.5 animate-pulse motion-reduce:animate-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="h-3.5 w-32 rounded-xs bg-term-border" />
                  <span className="h-4 w-16 rounded-xs bg-term-border" />
                </div>
                <div className="h-2 w-full rounded-xs bg-term-border" />
                <div className="flex items-center justify-between gap-2">
                  <span className="h-3 w-24 rounded-xs bg-term-border" />
                  <span className="h-3 w-14 rounded-xs bg-term-border" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isUsageError || !usageSummary ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-yellow-400/35 bg-yellow-400/10 p-3.5 text-xs text-yellow-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
            <div className="space-y-1">
              <p className="font-medium text-pretty">
                {usageProblemDetail ||
                  "Unable to load real-time usage quota right now."}
              </p>
              <p className="text-yellow-200/80 text-pretty">
                Click <strong>Retry Quota Sync</strong> or re-verify credentials
                in AI Agent Config.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refreshUsage.mutate()}
            disabled={refreshUsage.isPending}
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                refreshUsage.isPending &&
                  "animate-spin motion-reduce:animate-none"
              )}
            />
            <span>Retry Quota Sync</span>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {usageSummary.models.map((model) => {
            const isLow =
              !model.isExhausted && model.remainingPercentage <= 25;

            return (
              <div
                key={model.modelId}
                className={cn(
                  "flex flex-col justify-between rounded-md border p-3.5 transition-colors duration-150",
                  model.isExhausted
                    ? "border-red-500/35 bg-red-950/20"
                    : isLow
                    ? "border-yellow-400/35 bg-yellow-950/15"
                    : "border-term-border bg-term-void hover:border-term-control"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-phosphor-bright" />
                      <div className="min-w-0">
                        <h3 className="truncate font-mono text-xs font-semibold text-term-bright">
                          {model.displayName}
                        </h3>
                        <p className="truncate font-mono text-xs text-term-muted">
                          {model.modelId}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        model.isExhausted
                          ? "danger"
                          : isLow
                          ? "warning"
                          : "success"
                      }
                      className="tabular-nums"
                    >
                      {model.isExhausted
                        ? "0% EXHAUSTED"
                        : `${model.remainingPercentage}% LEFT`}
                    </Badge>
                  </div>

                  {/* Crisp Terminal Progress Bar */}
                  <div
                    role="progressbar"
                    aria-valuenow={model.remainingPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${model.displayName} remaining quota`}
                    className="mt-3 h-2 w-full overflow-hidden rounded-sm bg-term-border"
                  >
                    <div
                      className={cn(
                        "h-full rounded-sm transition-all duration-300",
                        model.isExhausted
                          ? "bg-red-500"
                          : isLow
                          ? "bg-yellow-400"
                          : "bg-phosphor"
                      )}
                      style={{ width: `${model.remainingPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-term-muted">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-term-muted" />
                    {formatRelativeResetTime(model.resetTimeUtc)}
                  </span>
                  <span className="tabular-nums text-term-muted">
                    USED {100 - model.remainingPercentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
