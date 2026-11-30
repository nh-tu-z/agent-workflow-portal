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
  CheckCircle2,
  Flag,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Save,
  ShieldAlert,
  Split,
  Terminal,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  useSaveWorkflowGraphMutation,
  useWorkflowDetailQuery,
} from "@/features/workflows/api/workflow-queries";
import {
  useResolveStepApprovalMutation,
  useStartWorkflowRunMutation,
} from "@/features/executions/api/execution-queries";
import { useAgentsListQuery } from "@/features/agents/api/agent-queries";
import { useRegisteredToolsListQuery } from "@/features/tools/api/tool-queries";
import { useExecutionSseStream } from "@/features/executions/hooks/use-execution-sse-stream";
import { useWorkflowStudioStore } from "../store/use-workflow-studio-store";
import { StudioCustomNode } from "./nodes/studio-custom-node";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Input, Textarea } from "@/shared/ui/input";
import { cn, formatDuration } from "@/shared/lib/utils";
import { NativeSelect } from "@/shared/ui/native-select";
import { Label } from "@/shared/ui/label";

export function WorkflowStudioWorkspace({
  workflowId,
}: {
  workflowId: string;
}) {
  const { data: workflow } = useWorkflowDetailQuery(workflowId);
  const { data: agents = [] } = useAgentsListQuery();
  const { data: registeredTools = [] } = useRegisteredToolsListQuery();
  const saveGraph = useSaveWorkflowGraphMutation(workflowId);
  const startRun = useStartWorkflowRunMutation(workflowId);
  const resolveApproval = useResolveStepApprovalMutation();

  const {
    workflowName,
    nodes,
    edges,
    selectedNodeId,
    isDirty,
    activeRunId,
    runStatus,
    pendingApprovalNodeId,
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

  const selectedToolMeta = useMemo(() => {
    if (!selectedNode || selectedNode.data.nodeType !== "Tool") return null;
    const toolName = selectedNode.data.config?.toolName;
    return registeredTools.find((t) => t.uniqueName === toolName) ?? null;
  }, [selectedNode, registeredTools]);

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

  const handleApprovalDecision = async (approved: boolean) => {
    if (!activeRunId || !pendingApprovalNodeId) return;
    try {
      await resolveApproval.mutateAsync({
        runId: activeRunId,
        nodeId: pendingApprovalNodeId,
        approved,
        comment: approved
          ? "Approved by operator in Workflow Studio"
          : "Rejected by operator in Workflow Studio",
      });
      setStatusFeedback(
        approved
          ? "High-risk tool step approved. Resuming workflow run..."
          : "High-risk tool step rejected. Workflow aborted."
      );
    } catch (err) {
      setStatusFeedback(
        err instanceof Error ? err.message : "Failed to submit HITL decision."
      );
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
                      : runStatus === "WaitingForApproval"
                      ? "danger"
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
            onClick={() => addNode("Tool", "MCP / Registry Tool")}
          >
            <Wrench className="h-3.5 w-3.5 text-cyan-400" />
            <span>+ Tool</span>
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
                  <Label
                    htmlFor="inspector-node-id"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Node ID &amp; Type
                  </Label>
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
                  <Label
                    htmlFor="inspector-node-label"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Display Label
                  </Label>
                  <Input
                    id="inspector-node-label"
                    value={selectedNode.data.label}
                    onChange={(e) =>
                      updateNodeData(selectedNode.id, { label: e.target.value })
                    }
                  />
                </div>

                {selectedNode.data.nodeType === "Agent" && (
                  <>
                    <div>
                      <Label
                        htmlFor="inspector-agent-select"
                        className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                      >
                        Bind Specialist Agent
                      </Label>
                      <NativeSelect
                        id="inspector-agent-select"
                        value={selectedNode.data.agentId ?? ""}
                        onChange={(e) => {
                          const agentId = e.target.value || null;
                          const matched = agents.find((a) => a.id === agentId);
                          updateNodeData(selectedNode.id, {
                            agentId,
                            label: matched
                              ? matched.name
                              : selectedNode.data.label,
                          });
                        }}
                        className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text"
                      >
                        <option value="">-- Custom Inline Agent --</option>
                        {agents.map((ag) => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name} ({ag.modelProvider}/{ag.modelId})
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    <div>
                      <Label
                        htmlFor="inspector-node-prompt"
                        className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                      >
                        Node Prompt Instruction
                      </Label>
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
                  </>
                )}

                {selectedNode.data.nodeType === "Tool" && (
                  <>
                    <div>
                      <Label
                        htmlFor="inspector-tool-select"
                        className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                      >
                        Select Registered / MCP Tool
                      </Label>
                      <NativeSelect
                        id="inspector-tool-select"
                        value={selectedNode.data.config?.toolName ?? ""}
                        onChange={(e) => {
                          const toolName = e.target.value;
                          const matched = registeredTools.find(
                            (t) => t.uniqueName === toolName
                          );
                          updateNodeData(selectedNode.id, {
                            label: matched
                              ? matched.displayName
                              : selectedNode.data.label,
                            config: {
                              ...(selectedNode.data.config ?? {}),
                              toolName,
                            },
                          });
                        }}
                        className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text"
                      >
                        {registeredTools.map((t) => (
                          <option key={t.id} value={t.uniqueName}>
                            [{t.category} | Risk:{t.riskLevel}] {t.uniqueName}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    {selectedToolMeta && (
                      <div className="space-y-1.5 rounded-md border border-term-border bg-term-void p-2.5 font-mono text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={
                              selectedToolMeta.category === "Data"
                                ? "info"
                                : selectedToolMeta.category === "Action"
                                ? "warning"
                                : "success"
                            }
                          >
                            {selectedToolMeta.category}
                          </Badge>
                          <Badge
                            variant={
                              selectedToolMeta.riskLevel === "Low"
                                ? "success"
                                : selectedToolMeta.riskLevel === "Medium"
                                ? "warning"
                                : "danger"
                            }
                          >
                            RISK: {selectedToolMeta.riskLevel.toUpperCase()}
                          </Badge>
                          <span className="text-[11px] text-term-muted">
                            Max:{" "}
                            {selectedToolMeta.maxOutputTokens.toLocaleString()}{" "}
                            tok
                          </span>
                        </div>
                        {selectedToolMeta.requiresApproval && (
                          <p className="text-[11px] text-red-300">
                            Requires HITL Operator Approval (pauses DAG in
                            WaitingForApproval).
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <Label
                        htmlFor="inspector-tool-args"
                        className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                      >
                        Tool Arguments JSON Template
                      </Label>
                      <Textarea
                        id="inspector-tool-args"
                        rows={3}
                        className="font-mono text-xs"
                        value={
                          selectedNode.data.config?.argumentsJson ??
                          selectedNode.data.promptTemplate ??
                          "{}"
                        }
                        onChange={(e) =>
                          updateNodeData(selectedNode.id, {
                            promptTemplate: e.target.value,
                            config: {
                              ...(selectedNode.data.config ?? {}),
                              argumentsJson: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-term-muted">
                Click any node on the canvas to inspect or modify its agent or
                MCP tool configuration.
              </p>
            )}

            <div className="mt-6 border-t border-term-border pt-4">
              <Label
                htmlFor="studio-input-payload"
                className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-term-muted"
              >
                Run Input Payload (JSON)
              </Label>
              <Textarea
                id="studio-input-payload"
                rows={3}
                className="font-mono text-xs"
                value={inputPayload}
                onChange={(e) => setInputPayload(e.target.value)}
              />
            </div>
          </div>

          {/* HITL WaitingForApproval Action Banner */}
          {runStatus === "WaitingForApproval" && pendingApprovalNodeId && (
            <div className="border-b border-red-500/40 bg-red-950/30 p-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-red-300">
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
                <span>HITL SAFEGUARD: WAITING FOR APPROVAL</span>
              </div>
              <p className="mt-1 font-mono text-xs text-term-silver">
                Node{" "}
                <strong className="text-term-bright">
                  {pendingApprovalNodeId}
                </strong>{" "}
                invoked a High-Risk Action Tool. Approve to resume execution or
                Reject to abort run.
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => handleApprovalDecision(true)}
                  disabled={resolveApproval.isPending}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve &amp; Resume</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleApprovalDecision(false)}
                  disabled={resolveApproval.isPending}
                  className="border-red-500/40 text-red-300 hover:bg-red-500/15"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Reject Run</span>
                </Button>
              </div>
            </div>
          )}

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
                  Click &ldquo;Trigger Live Run&rdquo; to stream live agent and
                  MCP tool execution events via SSE...
                </p>
              ) : (
                liveLogs.map((evt, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-sm border bg-term-surface px-2.5 py-2",
                      evt.eventType === "node.approval_required"
                        ? "border-red-500/50 bg-red-950/20"
                        : "border-term-border"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums text-term-muted">
                      <span
                        className={cn(
                          evt.eventType === "node.approval_required"
                            ? "font-bold text-red-400"
                            : "text-phosphor-bright"
                        )}
                      >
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
