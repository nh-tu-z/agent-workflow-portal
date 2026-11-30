"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FolderKanban, FolderPlus } from "lucide-react";
import {
  useDeleteWorkspaceMutation,
  useWorkspacesQuery,
} from "../api/workspace-queries";
import { AddWorkspaceModal } from "./add-workspace-modal";
import { WorkspaceListPanel } from "./workspace-list-panel";
import { WorkspaceSessionsPanel } from "./workspace-sessions-panel";
import type { WorkspaceDto } from "@/shared/api/schema";
import { Button } from "@/shared/ui/button";

export function WorkspacesManagementView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const workspaceParam = searchParams.get("workspace");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: workspaces = [], isLoading } = useWorkspacesQuery();
  const deleteWorkspace = useDeleteWorkspaceMutation();

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    workspaceParam
  );

  // Sync URL query param & default to first workspace if current selection doesn't exist
  useEffect(() => {
    if (workspaceParam && workspaces.some((w) => w.id === workspaceParam)) {
      setSelectedWorkspaceId(workspaceParam);
      return;
    }

    if (
      selectedWorkspaceId &&
      workspaces.some((w) => w.id === selectedWorkspaceId)
    ) {
      return;
    }

    const firstWorkspace = workspaces[0];
    if (firstWorkspace) {
      setSelectedWorkspaceId(firstWorkspace.id);
    } else {
      setSelectedWorkspaceId(null);
    }
  }, [workspaceParam, workspaces, selectedWorkspaceId]);

  const handleSelectWorkspace = (id: string) => {
    setSelectedWorkspaceId(id);
    router.replace(`/workspaces?workspace=${encodeURIComponent(id)}`, {
      scroll: false,
    });
  };

  const handleWorkspaceCreated = (created: WorkspaceDto) => {
    setIsAddModalOpen(false);
    handleSelectWorkspace(created.id);
  };

  const handleDeleteWorkspace = async (workspace: WorkspaceDto) => {
    setDeletingId(workspace.id);
    try {
      await deleteWorkspace.mutateAsync(workspace.id);
      if (selectedWorkspaceId === workspace.id) {
        const remaining = workspaces.filter((w) => w.id !== workspace.id);
        const nextId = remaining[0]?.id ?? null;
        setSelectedWorkspaceId(nextId);
        router.replace(
          nextId ? `/workspaces?workspace=${encodeURIComponent(nextId)}` : "/workspaces",
          { scroll: false }
        );
      }
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    } finally {
      setDeletingId(null);
    }
  };

  const selectedWorkspace =
    workspaces.find((w) => w.id === selectedWorkspaceId) ?? null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-term-border pb-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-mono text-xl font-bold tracking-tight text-term-bright">
              Workspace
            </h1>
            <p className="mt-1 text-sm text-term-muted">
              Manage local project folders and inspect all AI coding agent
              sessions scoped to each workspace.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="default"
          size="default"
          onClick={() => setIsAddModalOpen(true)}
        >
          <FolderPlus className="h-4 w-4" />
          <span>Add Workspace</span>
        </Button>
      </header>

      {/* Master-Detail Split Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[340px_1fr]">
        <WorkspaceListPanel
          workspaces={workspaces}
          isLoading={isLoading}
          selectedWorkspaceId={selectedWorkspaceId}
          onSelectWorkspace={handleSelectWorkspace}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onDeleteWorkspace={(w) => void handleDeleteWorkspace(w)}
          isDeletingId={deletingId}
        />

        <WorkspaceSessionsPanel
          workspace={selectedWorkspace}
          onOpenAddModal={() => setIsAddModalOpen(true)}
        />
      </div>

      <AddWorkspaceModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={handleWorkspaceCreated}
      />
    </div>
  );
}
