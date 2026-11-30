"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Cpu,
  Database,
  History,
  Layers,
  RefreshCw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  useActiveAccountTokenUsageQuery,
  useActiveAgentConfigQuery,
  useRefreshActiveAccountTokenUsageMutation,
} from "../api/agent-config-queries";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { cn } from "@/shared/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

function formatCompactTokens(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 10_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}

export function AccountTokenUsageOverviewCard() {
  const [activeTab, setActiveTab] = useState<"models" | "sessions">("models");

  const { data: activeConfig } = useActiveAgentConfigQuery();
  const {
    data: tokenUsage,
    isLoading,
    isError,
  } = useActiveAccountTokenUsageQuery();

  const refreshTokens = useRefreshActiveAccountTokenUsageMutation();

  if (isLoading) {
    return (
      <Card
        aria-busy="true"
        aria-label="Loading account token usage telemetry"
        className="h-64 animate-pulse bg-term-surface/60"
      />
    );
  }

  if (isError || !tokenUsage) {
    return (
      <Card className="border-yellow-400/35 bg-term-surface">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-yellow-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-yellow-400" />
            <span>
              Unable to aggregate local Antigravity session token transcripts right
              now. Make sure the Orchestrator API is running.
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refreshTokens.mutate()}
            disabled={refreshTokens.isPending}
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                refreshTokens.isPending && "animate-spin"
              )}
            />
            <span>Retry Scan</span>
          </Button>
        </div>
      </Card>
    );
  }

  const resolvedAccountLabel =
    tokenUsage.accountEmail ||
    activeConfig?.displayName ||
    "Local Antigravity Account";

  const cacheShare = Math.min(
    100,
    Math.max(0, tokenUsage.cacheHitRatePercentage)
  );
  const uncachedShare = Math.min(
    100,
    Math.max(0, 100 - tokenUsage.cacheHitRatePercentage)
  );

  return (
    <section aria-label="Account token usage aggregation">
      <Card className="space-y-5 border-teal-400/35 bg-term-surface">
        {/* Header: Account Identity & Scan Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-term-border pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-teal-400/35 bg-teal-400/10 text-tealSig">
              <Database className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-base font-semibold text-term-bright">
                  Account Token Telemetry — Input, Cache &amp; Output
                </h2>

                <Badge variant="success">
                  <UserCheck className="h-3 w-3" />
                  <span className="font-mono">{resolvedAccountLabel}</span>
                </Badge>

                <Badge variant="info" className="tabular-nums">
                  {tokenUsage.totalSessionsCount} SESSIONS •{" "}
                  {tokenUsage.totalLlmStepsCount.toLocaleString()} STEPS
                </Badge>
              </div>

              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-term-muted">
                <span>Aggregated across all local Antigravity brain logs</span>
                <span className="text-term-border">•</span>
                <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-xs text-term-text">
                  {tokenUsage.scannedBrainPaths.length} brain dir(s)
                </code>
                {tokenUsage.calculatedAtUtc && (
                  <span className="font-mono tabular-nums text-term-muted">
                    Synced{" "}
                    {new Date(tokenUsage.calculatedAtUtc).toLocaleTimeString()}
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
              onClick={() => refreshTokens.mutate()}
              disabled={refreshTokens.isPending}
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  refreshTokens.isPending && "animate-spin"
                )}
              />
              <span>Refresh Tokens</span>
            </Button>
          </div>
        </div>

        {/* 4-Column Core Token Metrics Grid */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Token In (Uncached) */}
          <div className="flex flex-col justify-between rounded-md border border-term-border bg-term-void p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                  <ArrowDownToLine className="h-3.5 w-3.5 text-amber-400" />
                  Token In (Uncached)
                </span>
                <Badge variant="warning" className="tabular-nums">
                  {tokenUsage.uncachedInputSharePercentage.toFixed(1)}% PROMPT
                </Badge>
              </div>

              <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
                {formatCompactTokens(tokenUsage.totalInputTokens)}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-term-muted">
                {tokenUsage.totalInputTokens.toLocaleString()} input_tokens
              </p>
            </div>

            <div className="mt-3 border-t border-term-border pt-2.5 font-mono text-xs tabular-nums text-term-muted">
              Avg {tokenUsage.avgInputTokensPerStep.toLocaleString()} / step
            </div>
          </div>

          {/* 2. Cached Token (Read) */}
          <div className="flex flex-col justify-between rounded-md border border-emerald-500/30 bg-term-void p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                  <Sparkles className="h-3.5 w-3.5 text-phosphor-bright" />
                  Cached Token (Read)
                </span>
                <Badge variant="success" className="tabular-nums">
                  {tokenUsage.cacheHitRatePercentage.toFixed(1)}% HIT
                </Badge>
              </div>

              <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-phosphor-bright">
                {formatCompactTokens(tokenUsage.totalCacheReadTokens)}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-term-muted">
                {tokenUsage.totalCacheReadTokens.toLocaleString()}{" "}
                cache_read_tokens
              </p>
            </div>

            <div className="mt-3 border-t border-term-border pt-2.5 font-mono text-xs tabular-nums text-term-muted">
              Avg {tokenUsage.avgCacheReadTokensPerStep.toLocaleString()} / step
            </div>
          </div>

          {/* 3. Token Out (Generated) */}
          <div className="flex flex-col justify-between rounded-md border border-term-border bg-term-void p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                  <ArrowUpFromLine className="h-3.5 w-3.5 text-tealSig" />
                  Token Out (Generated)
                </span>
                <Badge variant="info" className="tabular-nums">
                  OUTPUT
                </Badge>
              </div>

              <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
                {formatCompactTokens(tokenUsage.totalOutputTokens)}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-term-muted">
                {tokenUsage.totalOutputTokens.toLocaleString()} output_tokens
              </p>
            </div>

            <div className="mt-3 border-t border-term-border pt-2.5 font-mono text-xs tabular-nums text-term-muted">
              Avg {tokenUsage.avgOutputTokensPerStep.toLocaleString()} / step
              (thinking + tools)
            </div>
          </div>

          {/* 4. Grand Total & Peak Context Window */}
          <div className="flex flex-col justify-between rounded-md border border-term-border bg-term-void p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                  <Layers className="h-3.5 w-3.5 text-term-silver" />
                  Grand Total Tokens
                </span>
                <Badge variant="info" className="tabular-nums">
                  PEAK {formatCompactTokens(tokenUsage.peakContextWindowTokens)}
                </Badge>
              </div>

              <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
                {formatCompactTokens(tokenUsage.grandTotalTokens)}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-term-muted">
                {tokenUsage.grandTotalTokens.toLocaleString()} (In + Cache +
                Out)
              </p>
            </div>

            <div className="mt-3 border-t border-term-border pt-2.5 font-mono text-xs tabular-nums text-term-muted">
              Peak window:{" "}
              {tokenUsage.peakContextWindowTokens.toLocaleString()} •{" "}
              {tokenUsage.totalUserTurnsCount.toLocaleString()} turns
            </div>
          </div>
        </div>

        {/* Prompt Context Composition & Cache Efficiency Bar */}
        <div className="rounded-md border border-term-border bg-term-void p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-phosphor-bright" />
              <span className="font-mono font-semibold text-term-bright">
                Prompt Context Composition (Token In + Cached Token)
              </span>
            </div>
            <span className="font-mono tabular-nums text-term-muted">
              Total Prompt Context:{" "}
              <strong className="text-term-bright">
                {tokenUsage.totalPromptTokens.toLocaleString()}
              </strong>{" "}
              tokens
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={Math.round(cacheShare)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Prompt cache hit rate percentage"
            className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-sm bg-term-border"
          >
            <div
              className="h-full bg-phosphor transition-all duration-300"
              style={{ width: `${cacheShare}%` }}
              title={`Cached Token: ${tokenUsage.totalCacheReadTokens.toLocaleString()} (${cacheShare.toFixed(1)}%)`}
            />
            <div
              className="h-full bg-amber-400/80 transition-all duration-300"
              style={{ width: `${uncachedShare}%` }}
              title={`Uncached Token In: ${tokenUsage.totalInputTokens.toLocaleString()} (${uncachedShare.toFixed(1)}%)`}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-term-muted">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="h-2.5 w-2.5 rounded-xs bg-phosphor" />
                <span>
                  Cached Read:{" "}
                  <strong className="text-term-text">
                    {tokenUsage.totalCacheReadTokens.toLocaleString()}
                  </strong>{" "}
                  ({tokenUsage.cacheHitRatePercentage.toFixed(1)}%)
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400/80" />
                <span>
                  Uncached In:{" "}
                  <strong className="text-term-text">
                    {tokenUsage.totalInputTokens.toLocaleString()}
                  </strong>{" "}
                  ({tokenUsage.uncachedInputSharePercentage.toFixed(1)}%)
                </span>
              </span>
            </div>

            <span className="tabular-nums text-term-muted">
              Latest Active Context Window:{" "}
              <strong className="text-term-text">
                {tokenUsage.activeSessionContextWindowTokens.toLocaleString()}
              </strong>{" "}
              tokens
            </span>
          </div>
        </div>

        {/* Breakdown Section: By Model vs Recent Sessions */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("models")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold transition-colors",
                  activeTab === "models"
                    ? "border-emerald-500/40 bg-emerald-500/15 text-phosphor-bright"
                    : "border-term-border bg-term-void text-term-muted hover:text-term-text"
                )}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>
                  By Model ({tokenUsage.modelBreakdown.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("sessions")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold transition-colors",
                  activeTab === "sessions"
                    ? "border-teal-400/40 bg-teal-400/15 text-tealSig"
                    : "border-term-border bg-term-void text-term-muted hover:text-term-text"
                )}
              >
                <History className="h-3.5 w-3.5" />
                <span>
                  Recent Sessions ({tokenUsage.recentSessions.length})
                </span>
              </button>
            </div>

            <span className="font-mono text-xs text-term-muted">
              Account:{" "}
              <strong className="text-term-text">{resolvedAccountLabel}</strong>
            </span>
          </div>

          {activeTab === "models" ? (
            <div className="overflow-x-auto rounded-md border border-term-border bg-term-void">
              <Table className="w-full text-left font-mono text-xs">
                <TableHeader>
                  <TableRow className="border-b border-term-border bg-term-surface/60 text-term-muted">
                    <TableHead className="px-3.5 py-2.5 font-semibold">Model</TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Sessions
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      LLM Steps
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Token In
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Cached Token
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Token Out
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Cache Hit %
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-term-border">
                  {tokenUsage.modelBreakdown.map((m) => (
                    <TableRow
                      key={m.modelId}
                      className="transition-colors hover:bg-term-surface/40"
                    >
                      <TableCell className="px-3.5 py-2.5 font-semibold text-term-bright">
                        {m.modelId}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-term-muted">
                        {m.sessionsCount}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-term-text">
                        {m.llmStepsCount.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-amber-300">
                        {m.inputTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-phosphor-bright">
                        {m.cacheReadTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-tealSig">
                        {m.outputTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums">
                        <Badge
                          variant={
                            m.cacheHitRatePercentage >= 70
                              ? "success"
                              : m.cacheHitRatePercentage >= 40
                              ? "info"
                              : "warning"
                          }
                          className="tabular-nums"
                        >
                          {m.cacheHitRatePercentage.toFixed(1)}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-term-border bg-term-void">
              <Table className="w-full text-left font-mono text-xs">
                <TableHeader>
                  <TableRow className="border-b border-term-border bg-term-surface/60 text-term-muted">
                    <TableHead className="px-3.5 py-2.5 font-semibold">Session ID</TableHead>
                    <TableHead className="px-3.5 py-2.5 font-semibold">Source</TableHead>
                    <TableHead className="px-3.5 py-2.5 font-semibold">Model</TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Steps
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Token In
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Cached Token
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Token Out
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Peak Window
                    </TableHead>
                    <TableHead className="px-3.5 py-2.5 text-right font-semibold">
                      Cache Hit %
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-term-border">
                  {tokenUsage.recentSessions.map((s) => (
                    <TableRow
                      key={s.conversationId}
                      className="transition-colors hover:bg-term-surface/40"
                    >
                      <TableCell
                        className="px-3.5 py-2.5 font-semibold text-term-bright"
                        title={s.conversationId}
                      >
                        {s.conversationId.slice(0, 8)}...
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-term-muted">
                        {s.sourceBrain}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-term-text">
                        {s.model}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-term-text">
                        {s.llmStepsCount}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-amber-300">
                        {s.inputTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-phosphor-bright">
                        {s.cacheReadTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-tealSig">
                        {s.outputTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums text-term-muted">
                        {s.peakContextWindowTokens.toLocaleString()}
                      </TableCell>
                      <TableCell className="px-3.5 py-2.5 text-right tabular-nums">
                        <Badge
                          variant={
                            s.cacheHitRatePercentage >= 70
                              ? "success"
                              : s.cacheHitRatePercentage >= 40
                              ? "info"
                              : "warning"
                          }
                          className="tabular-nums"
                        >
                          {s.cacheHitRatePercentage.toFixed(1)}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
