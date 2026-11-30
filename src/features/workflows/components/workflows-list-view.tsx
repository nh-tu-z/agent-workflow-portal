"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, GitBranch, Layers, Plus } from "lucide-react";
import {
  useCreateWorkflowMutation,
  useWorkflowsListQuery,
} from "../api/workflow-queries";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { formatDateTime } from "@/shared/lib/utils";
import { Label } from "@/shared/ui/label";

export function WorkflowsListView() {
  const { data: workflows = [], isLoading } = useWorkflowsListQuery();
  const createWorkflow = useCreateWorkflowMutation();

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await createWorkflow.mutateAsync({
        name,
        description:
          description || "Custom multi-agent directed acyclic graph workflow.",
      });

      setName("");
      setDescription("");
      setIsCreating(false);
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-5">
        <div>
          <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
            Agent Workflows (DAGs)
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-term-muted">
            Design, version, and orchestrate multi-agent pipelines in the Visual
            Workflow Studio.
          </p>
        </div>
        <Button onClick={() => setIsCreating((v) => !v)}>
          <Plus className="h-4 w-4" />
          <span>{isCreating ? "Close" : "New Workflow DAG"}</span>
        </Button>
      </header>

      {isCreating && (
        <Card className="border-emerald-500/35 bg-term-surface">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-mono text-sm font-semibold text-phosphor-bright">
              Initialize New Workflow Graph
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label
                  htmlFor="wf-name"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Workflow Name *
                </Label>
                <Input
                  id="wf-name"
                  placeholder="e.g. Incident Triage & Root Cause Swarm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label
                  htmlFor="wf-description"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Description
                </Label>
                <Input
                  id="wf-description"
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
                {createWorkflow.isPending
                  ? "Creating..."
                  : "Create & Initialize Starter DAG"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card
              key={i}
              aria-busy="true"
              className="h-44 animate-pulse bg-term-surface/60"
            />
          ))}
        </div>
      ) : workflows.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-md border border-teal-400/35 bg-teal-400/10 text-tealSig">
            <GitBranch className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-mono text-base font-semibold text-term-bright">
            No Workflow DAGs Created Yet
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-term-muted">
            Initialize a starter directed acyclic graph to wire Trigger, Agent,
            Condition, and Output nodes in the Visual Workflow Studio.
          </p>
          <Button
            className="mt-4"
            size="sm"
            onClick={() => setIsCreating(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Workflow DAG</span>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {workflows.map((wf) => (
            <Card
              key={wf.id}
              className="flex flex-col justify-between transition-colors duration-150 hover:border-emerald-500/45"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-teal-400/35 bg-teal-400/10 text-tealSig">
                      <GitBranch className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-mono text-base font-semibold text-term-bright">
                        {wf.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-term-muted">
                        v{wf.version} • Updated{" "}
                        {formatDateTime(wf.updatedAtUtc || wf.createdAtUtc)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={wf.status === "Published" ? "success" : "warning"}
                  >
                    {wf.status.toUpperCase()}
                  </Badge>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-term-silver">
                  {wf.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-term-border pt-3.5">
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-term-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-phosphor-bright" />
                    {wf.nodeCount} Nodes
                  </span>
                  <span className="text-term-control">/</span>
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
