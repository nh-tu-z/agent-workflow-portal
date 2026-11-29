"use client";

import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import type {
  ExecutionStatus,
  ExecutionStreamEventDto,
  WorkflowDetailDto,
  WorkflowEdgeDto,
  WorkflowNodeDto,
  WorkflowNodeType,
} from "@/shared/api/schema";

export interface StudioNodeData extends Record<string, unknown> {
  label: string;
  nodeType: WorkflowNodeType;
  agentId?: string | null;
  promptTemplate?: string | null;
  config?: Record<string, string> | null;
}

export interface NodeLiveTelemetry {
  status: ExecutionStatus | "Idle";
  outputText: string;
  durationMs?: number | null;
}

interface WorkflowStudioState {
  workflowId: string | null;
  workflowName: string;
  nodes: Node<StudioNodeData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  isDirty: boolean;

  // Live Execution Overlay Slice
  activeRunId: string | null;
  runStatus: ExecutionStatus | "Idle";
  pendingApprovalNodeId: string | null;
  nodeTelemetry: Record<string, NodeLiveTelemetry>;
  liveLogs: ExecutionStreamEventDto[];

  // Actions
  hydrateFromDto: (workflow: WorkflowDetailDto) => void;
  onNodesChange: (changes: NodeChange<Node<StudioNodeData>>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  selectNode: (nodeId: string | null) => void;
  updateNodeData: (nodeId: string, partial: Partial<StudioNodeData>) => void;
  addNode: (type: WorkflowNodeType, label: string) => void;
  serializeToDto: () => { nodes: WorkflowNodeDto[]; edges: WorkflowEdgeDto[] };

  // Telemetry Actions
  resetTelemetry: (runId: string | null) => void;
  applyStreamEvent: (evt: ExecutionStreamEventDto) => void;
}

export const useWorkflowStudioStore = create<WorkflowStudioState>(
  (set, get) => ({
    workflowId: null,
    workflowName: "",
    nodes: [],
    edges: [],
    selectedNodeId: null,
    isDirty: false,
    activeRunId: null,
    runStatus: "Idle",
    pendingApprovalNodeId: null,
    nodeTelemetry: {},
    liveLogs: [],

    hydrateFromDto: (workflow) => {
      const rfNodes: Node<StudioNodeData>[] = workflow.nodes.map((n) => ({
        id: n.nodeId,
        type: "studioNode",
        position: { x: n.positionX, y: n.positionY },
        data: {
          label: n.label,
          nodeType: n.type,
          agentId: n.agentId,
          promptTemplate: n.promptTemplate,
          config: n.config ?? null,
        },
      }));

      const rfEdges: Edge[] = workflow.edges.map((e) => ({
        id: e.edgeId,
        source: e.sourceNodeId,
        target: e.targetNodeId,
        label: e.label || undefined,
        animated: true,
      }));

      set({
        workflowId: workflow.id,
        workflowName: workflow.name,
        nodes: rfNodes,
        edges: rfEdges,
        selectedNodeId: rfNodes[0]?.id ?? null,
        isDirty: false,
      });
    },

    onNodesChange: (changes) =>
      set((state) => ({
        nodes: applyNodeChanges(changes, state.nodes),
        isDirty: true,
      })),

    onEdgesChange: (changes) =>
      set((state) => ({
        edges: applyEdgeChanges(changes, state.edges),
        isDirty: true,
      })),

    onConnect: (connection) =>
      set((state) => ({
        edges: addEdge(
          {
            ...connection,
            id: `e_${connection.source}_${connection.target}_${Date.now()}`,
            animated: true,
          },
          state.edges
        ),
        isDirty: true,
      })),

    selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

    updateNodeData: (nodeId, partial) =>
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...partial } } : n
        ),
        isDirty: true,
      })),

    addNode: (nodeType, label) =>
      set((state) => {
        const id = `${nodeType.toLowerCase()}_${Date.now()
          .toString()
          .slice(-4)}`;
        const newNode: Node<StudioNodeData> = {
          id,
          type: "studioNode",
          position: {
            x: 240 + (state.nodes.length % 4) * 140,
            y: 140 + (state.nodes.length % 3) * 90,
          },
          data: {
            label,
            nodeType,
            promptTemplate:
              nodeType === "Agent"
                ? "Process upstream context and synthesize structured result."
                : nodeType === "Tool"
                ? '{"topic": "Verify Layer 2 MCP Tool execution"}'
                : null,
            config:
              nodeType === "Tool"
                ? {
                    toolName: "doc_retriever",
                    argumentsJson:
                      '{"topic": "Verify Layer 2 MCP Tool execution"}',
                  }
                : null,
          },
        };

        return {
          nodes: [...state.nodes, newNode],
          selectedNodeId: id,
          isDirty: true,
        };
      }),

    serializeToDto: () => {
      const { nodes, edges } = get();
      return {
        nodes: nodes.map((n) => ({
          nodeId: n.id,
          label: n.data.label,
          type: n.data.nodeType,
          agentId: n.data.agentId ?? null,
          promptTemplate: n.data.promptTemplate ?? null,
          positionX: Math.round(n.position.x),
          positionY: Math.round(n.position.y),
          config: n.data.config ?? null,
        })),
        edges: edges.map((e) => ({
          edgeId: e.id,
          sourceNodeId: e.source,
          targetNodeId: e.target,
          label: typeof e.label === "string" ? e.label : null,
          conditionExpression: null,
        })),
      };
    },

    resetTelemetry: (runId) =>
      set({
        activeRunId: runId,
        runStatus: runId ? "Queued" : "Idle",
        pendingApprovalNodeId: null,
        nodeTelemetry: {},
        liveLogs: [],
      }),

    applyStreamEvent: (evt) =>
      set((state) => {
        const nextTelemetry = { ...state.nodeTelemetry };
        let nextPendingApprovalNodeId = state.pendingApprovalNodeId;

        if (evt.nodeId) {
          const prev = nextTelemetry[evt.nodeId] ?? {
            status: "Idle",
            outputText: "",
          };

          if (evt.eventType === "node.started") {
            nextTelemetry[evt.nodeId] = {
              status: "Running",
              outputText: "",
              durationMs: 0,
            };
          } else if (evt.eventType === "node.approval_required") {
            nextTelemetry[evt.nodeId] = {
              status: "WaitingForApproval",
              outputText:
                evt.outputChunk ?? "Paused for HITL operator approval.",
              durationMs: evt.durationMs ?? prev.durationMs,
            };
            nextPendingApprovalNodeId = evt.nodeId;
          } else if (evt.eventType === "node.approved") {
            nextTelemetry[evt.nodeId] = {
              status: "Running",
              outputText: evt.outputChunk ?? prev.outputText,
              durationMs: evt.durationMs ?? prev.durationMs,
            };
            if (nextPendingApprovalNodeId === evt.nodeId) {
              nextPendingApprovalNodeId = null;
            }
          } else if (evt.eventType === "node.delta") {
            nextTelemetry[evt.nodeId] = {
              ...prev,
              status: "Running",
              outputText: prev.outputText + (evt.outputChunk ?? ""),
              durationMs: evt.durationMs ?? prev.durationMs,
            };
          } else if (evt.eventType === "node.completed") {
            nextTelemetry[evt.nodeId] = {
              status: "Succeeded",
              outputText: evt.outputChunk ?? prev.outputText,
              durationMs: evt.durationMs ?? prev.durationMs,
            };
            if (nextPendingApprovalNodeId === evt.nodeId) {
              nextPendingApprovalNodeId = null;
            }
          }
        }

        let nextRunStatus = state.runStatus;
        if (evt.eventType === "run.started") nextRunStatus = "Running";
        if (evt.eventType === "node.approval_required")
          nextRunStatus = "WaitingForApproval";
        if (evt.eventType === "node.approved") nextRunStatus = "Running";
        if (evt.eventType === "run.completed") {
          nextRunStatus = "Succeeded";
          nextPendingApprovalNodeId = null;
        }
        if (evt.eventType === "run.failed") {
          nextRunStatus = "Failed";
          nextPendingApprovalNodeId = null;
        }

        return {
          runStatus: nextRunStatus,
          pendingApprovalNodeId: nextPendingApprovalNodeId,
          nodeTelemetry: nextTelemetry,
          liveLogs: [...state.liveLogs, evt],
        };
      }),
  })
);
