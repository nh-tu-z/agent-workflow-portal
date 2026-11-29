import { Suspense } from "react";
import type { Metadata } from "next";
import { WorkspacesManagementView } from "@/features/workspaces/components/workspaces-management-view";

export const metadata: Metadata = {
  title: "Workspace | Agent Workflow Orchestrator",
  description:
    "Register local project folders as workspaces and inspect all AI coding agent sessions belonging to each workspace.",
};

export default function WorkspacesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-lg border border-term-border bg-term-surface/60" />
      }
    >
      <WorkspacesManagementView />
    </Suspense>
  );
}

