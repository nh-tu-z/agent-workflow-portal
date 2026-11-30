"use client";

import { Fragment, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  FolderOpen,
  History,
  Layers,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  useRefreshWorkspaceSessionsMutation,
  useWorkspaceSessionsQuery,
} from "../api/workspace-queries";
import type { WorkspaceDto } from "@/shared/api/schema";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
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
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

function formatTimestamp(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

interface WorkspaceSessionsPanelProps {
  workspace: WorkspaceDto | null;
  onOpenAddModal: () => void;
}

export function WorkspaceSessionsPanel({
  workspace,
  onOpenAddModal,
}: WorkspaceSessionsPanelProps) {
  const [search, setSearch] = useState("");
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useWorkspaceSessionsQuery(workspace?.id ?? null, { search });

  const refreshMutation = useRefreshWorkspaceSessionsMutation(
    workspace?.id ?? ""
  );

  const handleCopy = (value: string, key: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedId(key);
    setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  if (!workspace) {
    return (
      <Card className="flex min-h-[420px] flex-col items-center justify-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-term-border bg-term-void text-term-muted">
          <FolderOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-mono text-sm font-semibold text-term-bright">
          Select a workspace to inspect sessions
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-term-muted">
          Choose a workspace from the left panel or add a new local folder to
          view all Antigravity sessions associated with that directory.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenAddModal}
          className="mt-4"
        >
          Add Workspace Folder
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Workspace Header & KPI Summary */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-base font-semibold text-term-bright">
                {workspace.name}
              </h2>
              {workspace.folderExists ? (
                <Badge variant="success">LOCAL FOLDER</Badge>
              ) : (
                <Badge variant="warning">
                  <AlertTriangle className="h-3 w-3" />
                  PATH MISSING
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <code className="max-w-full truncate rounded-sm border border-term-border bg-term-void px-2 py-0.5 font-mono text-xs text-term-text">
                {workspace.folderPath}
              </code>
              <button
                type="button"
                onClick={() => handleCopy(workspace.folderPath, "folderPath")}
                className="inline-flex items-center gap-1 rounded border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-[11px] text-term-muted transition-colors hover:text-term-bright"
                title="Copy folder path"
              >
                {copiedId === "folderPath" ? (
                  <>
                    <Check className="h-3 w-3 text-phosphor-bright" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {workspace.description && (
              <p className="text-xs text-term-muted">{workspace.description}</p>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                refreshMutation.isPending && "animate-spin"
              )}
            />
            <span>Refresh Sessions</span>
          </Button>
        </div>

        {/* Compact KPI Strip */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-term-border bg-term-void p-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-term-muted">
              <History className="h-3.5 w-3.5 text-tealSig" />
              <span>Workspace Sessions</span>
            </div>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-term-bright">
              {summary?.totalSessionsCount ?? workspace.sessionCount}
            </p>
          </div>

          <div className="rounded-md border border-term-border bg-term-void p-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-term-muted">
              <Layers className="h-3.5 w-3.5 text-phosphor-bright" />
              <span>Total Tokens</span>
            </div>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-term-bright">
              {summary ? formatCompactTokens(summary.totalTokens) : "—"}
            </p>
          </div>

          <div className="rounded-md border border-term-border bg-term-void p-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-term-muted">
              <FolderOpen className="h-3.5 w-3.5 text-amber-400" />
              <span>Last Scanned</span>
            </div>
            <p className="mt-1.5 font-mono text-xs font-medium tabular-nums text-term-text">
              {summary?.scannedAtUtc
                ? new Date(summary.scannedAtUtc).toLocaleTimeString()
                : "—"}
            </p>
          </div>
        </div>
      </Card>

      {/* Sessions Table Card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-term-bright">
              Sessions in Folder
            </h3>
            {summary && (
              <Badge variant="info" className="tabular-nums">
                {summary.sessions.length}
              </Badge>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-term-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, model, or ID..."
              className="pl-8 font-mono text-xs"
              aria-label="Search workspace sessions"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-md border border-term-border bg-term-void/70"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-yellow-400/35 bg-term-void p-4">
            <div className="flex items-center gap-2 text-xs text-yellow-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-yellow-400" />
              <span>
                Unable to load sessions for this workspace. Make sure the
                Orchestrator API is running.
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </div>
        ) : !summary || summary.sessions.length === 0 ? (
          <div className="rounded-md border border-dashed border-term-border bg-term-void/50 px-6 py-12 text-center">
            <History className="mx-auto h-7 w-7 text-term-muted" />
            <p className="mt-3 font-mono text-xs font-semibold text-term-bright">
              {search.trim()
                ? `No sessions match "${search.trim()}"`
                : "No sessions found for this folder yet"}
            </p>
            <p className="mt-1 text-xs text-term-muted">
              Sessions from Antigravity IDE / CLI that reference files inside{" "}
              <code className="font-mono text-term-text">
                {workspace.folderPath}
              </code>{" "}
              will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-term-border bg-term-void">
            <Table className="w-full text-left font-mono text-xs">
              <TableHeader>
                <TableRow className="border-b border-term-border bg-term-surface/60 text-term-muted">
                  <TableHead className="w-8 px-2.5 py-2.5" />
                  <TableHead className="px-3 py-2.5 font-semibold">Session</TableHead>
                  <TableHead className="px-3 py-2.5 font-semibold">Model</TableHead>
                  <TableHead className="px-3 py-2.5 text-right font-semibold">
                    Turns / Steps
                  </TableHead>
                  <TableHead className="px-3 py-2.5 text-right font-semibold">
                    Total Tokens
                  </TableHead>
                  <TableHead className="px-3 py-2.5 text-right font-semibold">
                    Cache Hit %
                  </TableHead>
                  <TableHead className="px-3 py-2.5 text-right font-semibold">
                    Updated
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-term-border">
                {summary.sessions.map((session) => {
                  const isExpanded = expandedSessionId === session.sessionId;

                  return (
                    <Fragment key={session.sessionId}>
                      <TableRow
                        onClick={() =>
                          setExpandedSessionId(
                            isExpanded ? null : session.sessionId
                          )
                        }
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-term-surface/50",
                          isExpanded && "bg-term-surface/40"
                        )}
                      >
                        <TableCell className="px-2.5 py-3 text-term-muted">
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5 text-phosphor-bright" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </TableCell>

                        <TableCell className="max-w-xs px-3 py-3">
                          <p
                            className="truncate font-sans text-xs font-medium text-term-bright"
                            title={session.title}
                          >
                            {session.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-term-muted">
                            <span title={session.sessionId}>
                              {session.sessionId.slice(0, 8)}...
                            </span>
                            <span className="text-term-border">•</span>
                            <span>{session.sourceBrain}</span>
                          </div>
                        </TableCell>

                        <TableCell className="px-3 py-3 text-term-text">
                          {session.model}
                        </TableCell>

                        <TableCell className="px-3 py-3 text-right tabular-nums text-term-text">
                          {session.userTurnsCount} / {session.llmStepsCount}
                        </TableCell>

                        <TableCell className="px-3 py-3 text-right tabular-nums text-term-bright">
                          {formatCompactTokens(session.totalTokens)}
                        </TableCell>

                        <TableCell className="px-3 py-3 text-right tabular-nums">
                          <Badge
                            variant={
                              session.cacheHitRatePercentage >= 70
                                ? "success"
                                : session.cacheHitRatePercentage >= 40
                                ? "info"
                                : "warning"
                            }
                            className="tabular-nums"
                          >
                            {session.cacheHitRatePercentage.toFixed(1)}%
                          </Badge>
                        </TableCell>

                        <TableCell className="px-3 py-3 text-right tabular-nums text-term-muted">
                          {session.updatedAtUtc
                            ? new Date(session.updatedAtUtc).toLocaleDateString()
                            : "—"}
                        </TableCell>
                      </TableRow>

                      {isExpanded && (
                        <TableRow className="bg-term-surface/30">
                          <TableCell colSpan={7} className="px-5 py-4">
                            <div className="space-y-3 text-xs">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-term-muted">
                                    Session ID:
                                  </span>
                                  <code className="rounded border border-term-border bg-term-void px-1.5 py-0.5 text-term-bright">
                                    {session.sessionId}
                                  </code>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCopy(
                                        session.sessionId,
                                        session.sessionId
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 rounded border border-term-border bg-term-void px-1.5 py-0.5 text-[11px] text-term-muted hover:text-term-bright"
                                  >
                                    {copiedId === session.sessionId ? (
                                      <Check className="h-3 w-3 text-phosphor-bright" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                    <span>
                                      {copiedId === session.sessionId
                                        ? "Copied"
                                        : "Copy"}
                                    </span>
                                  </button>
                                </div>

                                <div className="text-[11px] text-term-muted">
                                  Started: {formatTimestamp(session.startedAtUtc)}{" "}
                                  • Updated:{" "}
                                  {formatTimestamp(session.updatedAtUtc)}
                                </div>
                              </div>

                              <div className="grid gap-2 sm:grid-cols-4">
                                <div className="rounded border border-term-border bg-term-void px-3 py-2">
                                  <span className="text-[10px] uppercase text-term-muted">
                                    Token In
                                  </span>
                                  <p className="mt-0.5 font-semibold tabular-nums text-amber-300">
                                    {session.inputTokens.toLocaleString()}
                                  </p>
                                </div>
                                <div className="rounded border border-term-border bg-term-void px-3 py-2">
                                  <span className="text-[10px] uppercase text-term-muted">
                                    Cached Read
                                  </span>
                                  <p className="mt-0.5 font-semibold tabular-nums text-phosphor-bright">
                                    {session.cacheReadTokens.toLocaleString()}
                                  </p>
                                </div>
                                <div className="rounded border border-term-border bg-term-void px-3 py-2">
                                  <span className="text-[10px] uppercase text-term-muted">
                                    Token Out
                                  </span>
                                  <p className="mt-0.5 font-semibold tabular-nums text-tealSig">
                                    {session.outputTokens.toLocaleString()}
                                  </p>
                                </div>
                                <div className="rounded border border-term-border bg-term-void px-3 py-2">
                                  <span className="text-[10px] uppercase text-term-muted">
                                    Peak Window
                                  </span>
                                  <p className="mt-0.5 font-semibold tabular-nums text-term-bright">
                                    {session.peakContextWindowTokens.toLocaleString()}
                                  </p>
                                </div>
                              </div>

                              {session.matchedPaths.length > 0 && (
                                <div className="space-y-1">
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-term-muted">
                                    <FileCode2 className="h-3.5 w-3.5 text-phosphor" />
                                    Matched Workspace Paths (
                                    {session.matchedPaths.length})
                                  </span>
                                  <div className="max-h-28 space-y-1 overflow-y-auto rounded border border-term-border bg-term-void p-2">
                                    {session.matchedPaths.map((p) => (
                                      <p
                                        key={p}
                                        className="truncate text-[11px] text-term-muted"
                                        title={p}
                                      >
                                        {p}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}

