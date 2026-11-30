"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Folder,
  FolderOpen,
  FolderPlus,
  Search,
  Trash2,
} from "lucide-react";
import type { WorkspaceDto } from "@/shared/api/schema";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";

function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return "No sessions yet";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Unknown";

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

interface WorkspaceListPanelProps {
  workspaces: WorkspaceDto[];
  isLoading: boolean;
  selectedWorkspaceId: string | null;
  onSelectWorkspace: (id: string) => void;
  onOpenAddModal: () => void;
  onDeleteWorkspace: (workspace: WorkspaceDto) => void;
  isDeletingId: string | null;
}

export function WorkspaceListPanel({
  workspaces,
  isLoading,
  selectedWorkspaceId,
  onSelectWorkspace,
  onOpenAddModal,
  onDeleteWorkspace,
  isDeletingId,
}: WorkspaceListPanelProps) {
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredWorkspaces = normalizedSearch
    ? workspaces.filter(
        (w) =>
          w.name.toLowerCase().includes(normalizedSearch) ||
          w.folderPath.toLowerCase().includes(normalizedSearch)
      )
    : workspaces;

  return (
    <Card className="flex flex-col gap-3.5 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
            Workspaces
          </h2>
          <Badge variant="default" className="tabular-nums">
            {workspaces.length}
          </Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenAddModal}
        >
          <FolderPlus className="h-3.5 w-3.5 text-phosphor-bright" />
          <span>Add</span>
        </Button>
      </div>

      {workspaces.length > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-term-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter workspaces..."
            className="pl-8 font-mono text-xs"
            aria-label="Filter workspaces"
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-md border border-term-border bg-term-void/70"
            />
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-term-border bg-term-void/50 px-4 py-10 text-center">
          <Folder className="h-8 w-8 text-term-muted" />
          <p className="mt-3 font-mono text-xs font-semibold text-term-bright">
            No workspaces added yet
          </p>
          <p className="mt-1 text-xs text-term-muted">
            Add a local project folder to discover and manage all its AI
            sessions.
          </p>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onOpenAddModal}
            className="mt-4"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>Add Workspace</span>
          </Button>
        </div>
      ) : filteredWorkspaces.length === 0 ? (
        <div className="rounded-md border border-dashed border-term-border bg-term-void/50 px-4 py-8 text-center font-mono text-xs text-term-muted">
          No workspaces match &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="space-y-2">
          {filteredWorkspaces.map((workspace) => {
            const isSelected = workspace.id === selectedWorkspaceId;
            const isConfirmingDelete = confirmDeleteId === workspace.id;
            const isDeleting = isDeletingId === workspace.id;

            return (
              <div
                key={workspace.id}
                className={cn(
                  "group rounded-md border transition-colors",
                  isSelected
                    ? "border-emerald-500/45 bg-emerald-500/10"
                    : "border-term-border bg-term-void hover:border-term-control hover:bg-term-elevated/40"
                )}
              >
                <div className="flex items-start gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => onSelectWorkspace(workspace.id)}
                    className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border",
                        isSelected
                          ? "border-emerald-500/40 bg-emerald-500/15 text-phosphor-bright"
                          : "border-term-border bg-term-surface text-term-muted"
                      )}
                    >
                      {isSelected ? (
                        <FolderOpen className="h-3.5 w-3.5" />
                      ) : (
                        <Folder className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "truncate font-mono text-xs font-semibold",
                            isSelected
                              ? "text-phosphor-bright"
                              : "text-term-bright"
                          )}
                        >
                          {workspace.name}
                        </span>
                        {!workspace.folderExists && (
                          <span
                            title="Directory no longer exists on disk"
                            className="text-yellow-400"
                          >
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          </span>
                        )}
                      </div>

                      <p
                        className="mt-0.5 truncate font-mono text-[11px] text-term-muted"
                        title={workspace.folderPath}
                      >
                        {workspace.folderPath}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-term-muted">
                        <Badge
                          variant={workspace.sessionCount > 0 ? "info" : "default"}
                          className="px-1.5 py-0 text-[10px] tabular-nums"
                        >
                          {workspace.sessionCount}{" "}
                          {workspace.sessionCount === 1 ? "session" : "sessions"}
                        </Badge>
                        <span>
                          {formatRelativeTime(workspace.lastSessionAtUtc)}
                        </span>
                      </div>
                    </div>
                  </button>

                  {isConfirmingDelete ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isDeleting}
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteWorkspace(workspace);
                        }}
                        className="px-2 py-1 text-[11px]"
                      >
                        Remove
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-1.5 py-1 text-[11px]"
                      >
                        No
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(workspace.id)}
                      aria-label={`Remove workspace ${workspace.name}`}
                      title="Remove workspace"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-term-muted opacity-70 transition-colors hover:bg-red-500/15 hover:text-red-300 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

