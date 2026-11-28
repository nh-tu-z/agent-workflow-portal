"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, GitBranch, Layers, Plus } from "lucide-react";
import {
  useCreateWorkflowMutation,
  useWorkflowsListQuery,
} from "../api/workflow-queries";
import { Badge, Button, Card, Input } from "@/shared/ui/primitives";
import { formatDateTime } from "@/shared/lib/utils";

export function WorkflowsListView() {
  const { data: workflows = [], isLoading } = useWorkflowsListQuery();
  const createWorkflow = useCreateWorkflowMutation();

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await createWorkflow.mutateAsync({
      name,
      description:
        description || "Custom multi-agent directed acyclic graph workflow.",
    });

    setName("");
    setDescription("");
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Agent Workflows (DAGs)
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Design, version, and orchestrate multi-agent pipelines in the Visual Workflow Studio.
          </p>
        </div>
        <Button onClick={() => setIsCreating((v) => !v)}>
          <Plus className="h-4 w-4" />
          <span>{isCreating ? "Close" : "New Workflow DAG"}</span>
        </Button>
      </div>

      {isCreating && (
        <Card className="border-blue-500/30 bg-slate-900/90">
          <form onSubmit={handleCreate} className="space-y-4">
            <h3 className="text-sm font-semibold text-blue-400">
              Initialize New Workflow Graph
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Workflow Name *
                </label>
                <Input
                  placeholder="e.g. Incident Triage & Root Cause Swarm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Description
                </label>
                <Input
                  placeholder="Describe the orchestration pipeline goal..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreating(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createWorkflow.isPending}>
                {createWorkflow.isPending ? "Creating..." : "Create & Initialize Starter DAG"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="h-44 animate-pulse bg-slate-900/40" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {workflows.map((wf) => (
            <Card
              key={wf.id}
              className="flex flex-col justify-between transition-all hover:border-blue-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/30">
                      <GitBranch className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{wf.name}</h3>
                      <p className="text-xs text-slate-400">
                        Version v{wf.version} • Updated{" "}
                        {formatDateTime(wf.updatedAtUtc || wf.createdAtUtc)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={wf.status === "Published" ? "success" : "warning"}
                  >
                    {wf.status}
                  </Badge>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {wf.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-blue-400" />
                    {wf.nodeCount} Nodes
                  </span>
                  <span>•</span>
                  <span>{wf.edgeCount} Directed Edges</span>
                </div>

                <Link href={`/workflows/${wf.id}/studio`}>
                  <Button size="sm">
                    <span>Open Visual Studio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
