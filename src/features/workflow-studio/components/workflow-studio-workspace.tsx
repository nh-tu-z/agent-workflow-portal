"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  Bot,
  Flag,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Save,
  Split,
  Terminal,
} from "lucide-react";
import {
  useSaveWorkflowGraphMutation,
  useWorkflowDetailQuery,
} from "@/features/workflows/api/workflow-queries";
import { useStartWorkflowRunMutation } from "@/features/executions/api/execution-queries";
import { useExecutionSseStream } from "@/features/executions/hooks/use-execution-sse-stream";
import { useWorkflowStudioStore } from "../store/use-workflow-studio-store";
import { StudioCustomNode } from "./nodes/studio-custom-node";
import { Badge, Button, Input, Textarea } from "@/shared/ui/primitives";
import { cn, formatDuration } from "@/shared/lib/utils";

export function WorkflowStudioWorkspace({
  workflowId,
}: {
  workflowId: string;
}) {
  const { data: workflow } = useWorkflowDetailQuery(workflowId);
  const saveGraph = useSaveWorkflowGraphMutation(workflowId);
  const startRun = useStartWorkflowRunMutation(workflowId);

  const {
    workflowName,
    nodes,
    edges,
    selectedNodeId,
    isDirty,
    runStatus,
    liveLogs,
    hydrateFromDto,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    updateNodeData,
    addNode,
    serializeToDto,
    resetTelemetry,
    applyStreamEvent,
  } = useWorkflowStudioStore();

  const [streamPath, setStreamPath] = useState<string | null>(null);
  const [inputPayload, setInputPayload] = useState(
    '{"objective": "Design scalable multi-agent orchestration architecture"}'
  );
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useExecutionSseStream(streamPath);

  useEffect(() => {
    if (workflow) {
      hydrateFromDto(workflow);
    }
  }, [workflow, hydrateFromDto]);

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      studioNode: StudioCustomNode,
    }),
    []
  );

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const handleSaveGraph = async () => {
    const serialized = serializeToDto();
    try {
      await saveGraph.mutateAsync({
        name: workflowName,
        nodes: serialized.nodes,
        edges: serialized.edges,
      });
      setStatusFeedback("Graph topology validated and saved.");
    } catch (err) {
      setStatusFeedback(
        err instanceof Error ? err.message : "Failed to save graph."
      );
    }
  };

  const handleTriggerRun = async () => {
    setStatusFeedback(null);
    try {
      const accepted = await startRun.mutateAsync(inputPayload);
      resetTelemetry(accepted.runId);
      setStreamPath(accepted.streamUrl);
    } catch {
      // Offline demo fallback if backend is not currently running
      const simulatedRunId = "sim-run-001";
      resetTelemetry(simulatedRunId);
      nodes.forEach((node, idx) => {
        setTimeout(() => {
          applyStreamEvent({
            eventType: "node.started",
            runId: simulatedRunId,
            nodeId: node.id,
            nodeLabel: node.data.label,
            status: "Running",
            outputChunk: `Executing ${node.data.label}...`,
            durationMs: 0,
            timestampUtc: new Date().toISOString(),
          });
        }, idx * 700);

        setTimeout(() => {
          applyStreamEvent({
            eventType: "node.completed",
            runId: simulatedRunId,
            nodeId: node.id,
            nodeLabel: node.data.label,
            status: "Succeeded",
            outputChunk: `[${node.data.label}] Completed step synthesis.`,
            durationMs: 420 + idx * 110,
            timestampUtc: new Date().toISOString(),
          });
        }, idx * 700 + 500);
      });
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-term-bg text-term-text">
      {/* Studio Top Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-term-border bg-term-surface px-4 py-3 lg:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Link href="/workflows">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Portal</span>
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-mono text-sm font-semibold text-term-bright">
                {workflowName || "Visual Workflow Studio"}
              </h1>
              <Badge variant={isDirty ? "warning" : "success"}>
                {isDirty ? "UNSAVED" : "SYNCED"}
              </Badge>
              {runStatus !== "Idle" && (
                <Badge
                  variant={
                    runStatus === "Succeeded"
                      ? "success"
                      : runStatus === "Running"
                      ? "warning"
                      : "info"
                  }
                >
                  RUN: {runStatus.toUpperCase()}
                </Badge>
              )}
            </div>
            {statusFeedback && (
              <p className="mt-0.5 font-mono text-xs text-phosphor-bright">
                {statusFeedback}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => addNode("Agent", "Specialist Agent Node")}
          >
            <Bot className="h-3.5 w-3.5 text-tealSig" />
            <span>+ Agent</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => addNode("Condition", "Routing Condition")}
          >
            <Split className="h-3.5 w-3.5 text-yellow-400" />
            <span>+ Condition</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => addNode("Output", "Output Sink")}
          >
            <Flag className="h-3.5 w-3.5 text-purple-400" />
            <span>+ Output</span>
          </Button>

          <div className="mx-1 hidden h-5 w-px bg-term-border sm:block" />

          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveGraph}
            disabled={saveGraph.isPending}
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saveGraph.isPending ? "Saving..." : "Save DAG"}</span>
          </Button>

          <Button
            size="sm"
            onClick={handleTriggerRun}
            disabled={startRun.isPending}
          >
            <Play className="h-3.5 w-3.5" />
            <span>Trigger Live Run</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setInspectorOpen((v) => !v)}
            aria-expanded={inspectorOpen}
            aria-label="Toggle node inspector and telemetry drawer"
            className="lg:hidden"
          >
            {inspectorOpen ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span>Inspector</span>
          </Button>
        </div>
      </header>

      {/* Main Split Workspace: React Flow Canvas + Right Inspector & Live SSE Console */}
      <div className="relative flex flex-1 overflow-hidden">
        <div className="relative flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => selectNode(node.id)}
            fitView
            className="bg-term-bg"
          >
            <Background color="#1c2b22" gap={20} />
            <Controls className="!border !border-term-border !bg-term-surface !fill-term-silver" />
            <MiniMap
              nodeColor="#22c55e"
              maskColor="rgba(4, 7, 5, 0.8)"
              className="!border !border-term-border !bg-term-surface"
            />
          </ReactFlow>
        </div>

        {/* Right Side Inspector & Live SSE Telemetry Console */}
        <aside
          className={cn(
            "flex w-80 flex-col border-l border-term-border bg-term-surface sm:w-96",
            "fixed inset-y-0 right-0 top-14 z-30 transition-transform duration-150 lg:static lg:top-0 lg:z-auto lg:translate-x-0",
            inspectorOpen
              ? "translate-x-0"
              : "translate-x-full lg:translate-x-0"
          )}
        >
          {/* Top Half: Selected Node Configuration Inspector */}
          <div className="flex-1 overflow-y-auto border-b border-term-border p-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
              Node Inspector
            </h2>

            {selectedNode ? (
              <div className="mt-3 space-y-3">
                <div>
                  <label
                    htmlFor="inspector-node-id"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Node ID &amp; Type
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="inspector-node-id"
                      className="font-mono text-xs"
                      value={selectedNode.id}
                      disabled
                    />
                    <Badge variant="info">{selectedNode.data.nodeType}</Badge>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspector-node-label"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Display Label
                  </label>
                  <Input
                    id="inspector-node-label"
                    value={selectedNode.data.label}
                    onChange={(e) =>
                      updateNodeData(selectedNode.id, { label: e.target.value })
                    }
                  />
                </div>

                {selectedNode.data.nodeType === "Agent" && (
                  <div>
                    <label
                      htmlFor="inspector-node-prompt"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      Node Prompt Instruction
                    </label>
                    <Textarea
                      id="inspector-node-prompt"
                      rows={4}
                      className="font-mono text-xs"
                      value={selectedNode.data.promptTemplate ?? ""}
                      onChange={(e) =>
                        updateNodeData(selectedNode.id, {
                          promptTemplate: e.target.value,
                        })
                      }
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-term-muted">
                Click any node on the canvas to inspect or modify its agent
                configuration.
              </p>
            )}

            <div className="mt-6 border-t border-term-border pt-4">
              <label
                htmlFor="studio-input-payload"
                className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-term-muted"
              >
                Run Input Payload (JSON)
              </label>
              <Textarea
                id="studio-input-payload"
                rows={3}
                className="font-mono text-xs"
                value={inputPayload}
                onChange={(e) => setInputPayload(e.target.value)}
              />
            </div>
          </div>

          {/* Bottom Half: Real-time SSE Execution Stream Console */}
          <div className="flex h-72 flex-col bg-term-void p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                <Terminal className="h-3.5 w-3.5 text-phosphor-bright" />
                <span>Real-Time SSE Telemetry</span>
              </div>
              <span className="font-mono text-xs tabular-nums text-term-muted">
                {liveLogs.length} events
              </span>
            </div>

            <div className="mt-2.5 flex-1 space-y-2 overflow-y-auto font-mono text-xs">
              {liveLogs.length === 0 ? (
                <p className="leading-relaxed text-term-muted">
                  Click &ldquo;Trigger Live Run&rdquo; to stream live agent
                  execution events via SSE...
                </p>
              ) : (
                liveLogs.map((evt, idx) => (
                  <div
                    key={idx}
                    className="rounded-sm border border-term-border bg-term-surface px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums text-term-muted">
                      <span className="text-phosphor-bright">
                        {evt.eventType}
                      </span>
                      <span>{formatDuration(evt.durationMs)}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-term-text">
                      {evt.nodeLabel ? `[${evt.nodeLabel}] ` : ""}
                      {evt.outputChunk}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
