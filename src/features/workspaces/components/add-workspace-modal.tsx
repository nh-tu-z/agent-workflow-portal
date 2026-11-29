"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  Check,
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Loader2,
  X,
} from "lucide-react";
import {
  useBrowseLocalDirectoriesQuery,
  useCreateWorkspaceMutation,
} from "../api/workspace-queries";
import { ApiClientError } from "@/shared/api/client";
import type { WorkspaceDto } from "@/shared/api/schema";
import { Button, Input } from "@/shared/ui/primitives";

function extractFolderName(rawPath: string): string {
  const trimmed = rawPath.trim().replace(/[\\/]+$/, "");
  if (!trimmed) return "";
  const parts = trimmed.split(/[\\/]/);
  return parts[parts.length - 1] || trimmed;
}

interface AddWorkspaceModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (workspace: WorkspaceDto) => void;
}

export function AddWorkspaceModal({
  open,
  onClose,
  onCreated,
}: AddWorkspaceModalProps) {
  const [folderPath, setFolderPath] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [hasCustomName, setHasCustomName] = useState(false);
  const [description, setDescription] = useState("");
  const [browsePath, setBrowsePath] = useState<string | undefined>(undefined);
  const [showBrowser, setShowBrowser] = useState(true);

  const createWorkspace = useCreateWorkspaceMutation();
  const {
    data: browseResult,
    isLoading: isBrowsing,
    isError: isBrowseError,
    error: browseError,
  } = useBrowseLocalDirectoriesQuery(browsePath, open && showBrowser);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const resetForm = () => {
    setFolderPath("");
    setDisplayName("");
    setHasCustomName(false);
    setDescription("");
    setBrowsePath(undefined);
    createWorkspace.reset();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFolderPathChange = (nextPath: string) => {
    setFolderPath(nextPath);
    if (!hasCustomName) {
      setDisplayName(extractFolderName(nextPath));
    }
  };

  const handleSelectDirectory = (selectedPath: string, folderName: string) => {
    setFolderPath(selectedPath);
    if (!hasCustomName) {
      setDisplayName(folderName || extractFolderName(selectedPath));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPath = folderPath.trim();
    if (!trimmedPath) return;

    try {
      const created = await createWorkspace.mutateAsync({
        folderPath: trimmedPath,
        name: displayName.trim() || null,
        description: description.trim() || null,
      });
      resetForm();
      onCreated(created);
    } catch {
      // Error surfaced via createWorkspace.error
    }
  };

  if (!open) return null;

  const submitErrorMessage =
    createWorkspace.error instanceof ApiClientError
      ? createWorkspace.error.detail || createWorkspace.error.message
      : createWorkspace.error?.message;

  const browseErrorMessage =
    browseError instanceof ApiClientError
      ? browseError.detail || browseError.message
      : browseError instanceof Error
      ? browseError.message
      : "Unable to browse local directories.";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-workspace-modal-title"
    >
      <div
        className="fixed inset-0 bg-term-void/85 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-term-border bg-term-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-term-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
              <FolderPlus className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-workspace-modal-title"
                className="font-mono text-sm font-semibold text-term-bright"
              >
                Add Workspace Folder
              </h2>
              <p className="text-xs text-term-muted">
                Select a local project directory. Display name defaults to the
                folder name.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close add workspace dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-term-muted transition-colors hover:bg-term-elevated hover:text-term-bright"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-5"
        >
          {submitErrorMessage && (
            <div className="flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{submitErrorMessage}</span>
            </div>
          )}

          {/* Local Folder Browser */}
          <div className="space-y-2 rounded-md border border-term-border bg-term-void p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Local Folder Browser
              </span>
              <button
                type="button"
                onClick={() => setShowBrowser((prev) => !prev)}
                className="font-mono text-xs text-phosphor-bright hover:underline"
              >
                {showBrowser ? "Hide browser" : "Show browser"}
              </button>
            </div>

            {showBrowser && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!browseResult?.parentPath || isBrowsing}
                    onClick={() => {
                      if (browseResult?.parentPath) {
                        setBrowsePath(browseResult.parentPath);
                      }
                    }}
                    title="Go to parent directory"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Up</span>
                  </Button>

                  <div className="min-w-0 flex-1 truncate rounded-md border border-term-border bg-term-surface px-2.5 py-1.5 font-mono text-xs text-term-text">
                    {browseResult?.currentPath || "Loading..."}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!browseResult || isBrowsing}
                    onClick={() => {
                      if (browseResult) {
                        handleSelectDirectory(
                          browseResult.currentPath,
                          browseResult.folderName
                        );
                      }
                    }}
                  >
                    <Check className="h-3.5 w-3.5 text-phosphor-bright" />
                    <span>Use This Folder</span>
                  </Button>
                </div>

                {isBrowsing ? (
                  <div className="flex h-40 items-center justify-center gap-2 font-mono text-xs text-term-muted">
                    <Loader2 className="h-4 w-4 animate-spin text-phosphor" />
                    <span>Reading local directories...</span>
                  </div>
                ) : isBrowseError ? (
                  <div className="rounded-md border border-yellow-400/30 bg-yellow-400/5 p-3 text-xs text-yellow-200">
                    {browseErrorMessage} You can still paste the absolute folder
                    path below.
                  </div>
                ) : browseResult && browseResult.directories.length > 0 ? (
                  <div className="max-h-48 divide-y divide-term-border overflow-y-auto rounded-md border border-term-border bg-term-surface/40">
                    {browseResult.directories.map((dir) => {
                      const isSelected =
                        folderPath.trim().replace(/[\\/]+$/, "") ===
                        dir.fullPath.replace(/[\\/]+$/, "");

                      return (
                        <div
                          key={dir.fullPath}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs transition-colors hover:bg-term-elevated/60"
                        >
                          <button
                            type="button"
                            onClick={() => setBrowsePath(dir.fullPath)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left font-mono text-term-text hover:text-term-bright"
                            title={`Open ${dir.fullPath}`}
                          >
                            {dir.hasSubdirectories ? (
                              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-phosphor" />
                            ) : (
                              <Folder className="h-3.5 w-3.5 shrink-0 text-term-muted" />
                            )}
                            <span className="truncate">{dir.name}</span>
                            {dir.hasSubdirectories && (
                              <ChevronRight className="h-3 w-3 shrink-0 text-term-muted" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleSelectDirectory(dir.fullPath, dir.name)
                            }
                            className={
                              isSelected
                                ? "rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-phosphor-bright"
                                : "rounded border border-term-control bg-term-void px-2 py-0.5 font-mono text-[11px] text-term-muted transition-colors hover:border-phosphor/50 hover:text-term-bright"
                            }
                          >
                            {isSelected ? "Selected" : "Select"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-term-border font-mono text-xs text-term-muted">
                    No subdirectories in this folder. Click &ldquo;Use This
                    Folder&rdquo; above to select it.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Folder Path Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="workspace-folder-path"
              className="block font-mono text-xs font-semibold text-term-text"
            >
              Folder Path <span className="text-red-400">*</span>
            </label>
            <Input
              id="workspace-folder-path"
              value={folderPath}
              onChange={(e) => handleFolderPathChange(e.target.value)}
              placeholder="/Users/you/my-project"
              required
              className="font-mono text-xs"
            />
          </div>

          {/* Display Name Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="workspace-display-name"
                className="block font-mono text-xs font-semibold text-term-text"
              >
                Display Name
              </label>
              <span className="font-mono text-[11px] text-term-muted">
                Auto-filled from folder name
              </span>
            </div>
            <Input
              id="workspace-display-name"
              value={displayName}
              onChange={(e) => {
                const next = e.target.value;
                setDisplayName(next);
                setHasCustomName(next.trim().length > 0);
              }}
              placeholder={
                extractFolderName(folderPath) || "e.g. agent-workflow-orchestrator"
              }
              maxLength={120}
              className="font-mono text-xs"
            />
          </div>

          {/* Optional Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="workspace-description"
              className="block font-mono text-xs font-semibold text-term-text"
            >
              Notes <span className="text-term-muted">(optional)</span>
            </label>
            <Input
              id="workspace-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note about this workspace..."
              maxLength={500}
              className="text-xs"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-term-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleClose}
              disabled={createWorkspace.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!folderPath.trim() || createWorkspace.isPending}
            >
              {createWorkspace.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <FolderPlus className="h-3.5 w-3.5" />
                  <span>Add Workspace</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

