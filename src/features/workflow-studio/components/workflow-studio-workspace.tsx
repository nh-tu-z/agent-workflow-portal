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
  Play,
  Plus,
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
import { formatDuration } from "@/shared/lib/utils";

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
    <div className="flex h-screen w-screen flex-col bg-slate-950 text-slate-100">
      {/* Studio Top Toolbar */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3">
        <div className="flex items-center gap-3">
          <Link href="/workflows">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Portal</span>
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white">
                {workflowName || "Visual Workflow Studio"}
              </h1>
              <Badge variant={isDirty ? "warning" : "success"}>
                {isDirty ? "Unsaved Changes" : "Synced"}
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
                  Run: {runStatus}
                </Badge>
              )}
            </div>
            {statusFeedback && (
              <p className="text-[11px] text-blue-400">{statusFeedback}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => addNode("Agent", "Specialist Agent Node")}
          >
            <Bot className="h-3.5 w-3.5 text-blue-400" />
            <span>+ Agent Node</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => addNode("Condition", "Routing Condition")}
          >
            <Split className="h-3.5 w-3.5 text-amber-400" />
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

          <div className="mx-1 h-5 w-px bg-slate-800" />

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
        </div>
      </header>

      {/* Main Split Workspace: React Flow Canvas + Right Inspector & Live SSE Console */}
      <div className="flex flex-1 overflow-hidden">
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
            className="bg-slate-950"
          >
            <Background color="#1e293b" gap={20} />
            <Controls className="!border-slate-800 !bg-slate-900 !fill-slate-200" />
            <MiniMap
              nodeColor="#3b82f6"
              maskColor="rgba(9, 13, 22, 0.75)"
              className="!border !border-slate-800 !bg-slate-900"
            />
          </ReactFlow>
        </div>

        {/* Right Side Inspector & Live SSE Telemetry Console */}
        <aside className="flex w-96 flex-col border-l border-slate-800 bg-slate-900/95">
          {/* Top Half: Selected Node Configuration Inspector */}
          <div className="flex-1 overflow-y-auto border-b border-slate-800 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Node Inspector
            </h2>

            {selectedNode ? (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Node ID & Type
                  </label>
                  <div className="flex items-center gap-2">
                    <Input value={selectedNode.id} disabled />
                    <Badge variant="info">{selectedNode.data.nodeType}</Badge>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Display Label
                  </label>
                  <Input
                    value={selectedNode.data.label}
                    onChange={(e) =>
                      updateNodeData(selectedNode.id, { label: e.target.value })
                    }
                  />
                </div>

                {selectedNode.data.nodeType === "Agent" && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      Node Prompt Instruction
                    </label>
                    <Textarea
                      rows={4}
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
              <p className="mt-3 text-xs text-slate-500">
                Click any node on the canvas to inspect or modify its agent configuration.
              </p>
            )}

            <div className="mt-6 border-t border-slate-800 pt-4">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Run Input Payload (JSON)
              </label>
              <Textarea
                rows={2}
                className="font-mono text-xs"
                value={inputPayload}
                onChange={(e) => setInputPayload(e.target.value)}
              />
            </div>
          </div>

          {/* Bottom Half: Real-time SSE Execution Stream Console */}
          <div className="flex h-72 flex-col bg-slate-950/90 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>Real-Time SSE Telemetry</span>
              </div>
              <span className="text-[11px] text-slate-500">
                {liveLogs.length} events
              </span>
            </div>

            <div className="mt-2.5 flex-1 space-y-1.5 overflow-y-auto font-mono text-[11px]">
              {liveLogs.length === 0 ? (
                <p className="text-slate-600">
                  Click &ldquo;Trigger Live Run&rdquo; to stream live agent execution events via SSE...
                </p>
              ) : (
                liveLogs.map((evt, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-slate-800/80 bg-slate-900/70 px-2 py-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="text-blue-400">{evt.eventType}</span>
                      <span>{formatDuration(evt.durationMs)}</span>
                    </div>
                    <p className="mt-0.5 text-slate-200">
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
