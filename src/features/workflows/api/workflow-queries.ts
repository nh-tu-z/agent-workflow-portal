"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type {
  CreateWorkflowRequest,
  UpdateWorkflowGraphRequest,
  WorkflowDetailDto,
  WorkflowSummaryDto,
} from "@/shared/api/schema";

export const workflowKeys = {
  all: ["workflows"] as const,
  lists: () => [...workflowKeys.all, "list"] as const,
  details: () => [...workflowKeys.all, "detail"] as const,
  detail: (id: string) => [...workflowKeys.details(), id] as const,
};

export const FALLBACK_WORKFLOW_DETAIL: WorkflowDetailDto = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  name: "Multi-Agent Research & QA Pipeline",
  description:
    "End-to-end autonomous pipeline: Task Planning -> Deep Research -> Security & Quality Review.",
  status: "Published",
  version: 1,
  createdAtUtc: new Date().toISOString(),
  nodes: [
    {
      nodeId: "trigger_1",
      label: "Incoming Task Payload",
      type: "Trigger",
      positionX: 60,
      positionY: 200,
    },
    {
      nodeId: "agent_planner",
      label: "Architect Planner Agent",
      type: "Agent",
      promptTemplate: "Analyze input objective and produce an execution blueprint.",
      positionX: 350,
      positionY: 200,
    },
    {
      nodeId: "agent_researcher",
      label: "Deep Research Agent",
      type: "Agent",
      promptTemplate:
        "Execute technical research and synthesize findings based on blueprint.",
      positionX: 670,
      positionY: 100,
    },
    {
      nodeId: "agent_reviewer",
      label: "Quality & Security Critic",
      type: "Agent",
      promptTemplate:
        "Audit research output for accuracy, security, and completeness.",
      positionX: 670,
      positionY: 300,
    },
    {
      nodeId: "output_1",
      label: "Final Synthesized Report",
      type: "Output",
      positionX: 1000,
      positionY: 200,
    },
  ],
  edges: [
    {
      edgeId: "e_trigger_planner",
      sourceNodeId: "trigger_1",
      targetNodeId: "agent_planner",
      label: "User Prompt",
    },
    {
      edgeId: "e_planner_researcher",
      sourceNodeId: "agent_planner",
      targetNodeId: "agent_researcher",
      label: "Subtasks",
    },
    {
      edgeId: "e_researcher_reviewer",
      sourceNodeId: "agent_researcher",
      targetNodeId: "agent_reviewer",
      label: "Draft Artifact",
    },
    {
      edgeId: "e_reviewer_output",
      sourceNodeId: "agent_reviewer",
      targetNodeId: "output_1",
      label: "Approved Report",
    },
  ],
};

export function useWorkflowsListQuery() {
  return useQuery({
    queryKey: workflowKeys.lists(),
    queryFn: async (): Promise<WorkflowSummaryDto[]> => {
      try {
        return await apiClient.get<WorkflowSummaryDto[]>("/api/v1/workflows");
      } catch {
        return [
          {
            id: FALLBACK_WORKFLOW_DETAIL.id,
            name: FALLBACK_WORKFLOW_DETAIL.name,
            description: FALLBACK_WORKFLOW_DETAIL.description,
            status: FALLBACK_WORKFLOW_DETAIL.status,
            version: FALLBACK_WORKFLOW_DETAIL.version,
            nodeCount: FALLBACK_WORKFLOW_DETAIL.nodes.length,
            edgeCount: FALLBACK_WORKFLOW_DETAIL.edges.length,
            createdAtUtc: FALLBACK_WORKFLOW_DETAIL.createdAtUtc,
          },
        ];
      }
    },
  });
}

export function useWorkflowDetailQuery(id: string) {
  return useQuery({
    queryKey: workflowKeys.detail(id),
    queryFn: async (): Promise<WorkflowDetailDto> => {
      try {
        return await apiClient.get<WorkflowDetailDto>(`/api/v1/workflows/${id}`);
      } catch {
        return { ...FALLBACK_WORKFLOW_DETAIL, id };
      }
    },
  });
}

export function useCreateWorkflowMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateWorkflowRequest) =>
      apiClient.post<WorkflowDetailDto, CreateWorkflowRequest>(
        "/api/v1/workflows",
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workflowKeys.lists() });
    },
  });
}

export function useSaveWorkflowGraphMutation(workflowId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateWorkflowGraphRequest) =>
      apiClient.put<WorkflowDetailDto, UpdateWorkflowGraphRequest>(
        `/api/v1/workflows/${workflowId}/graph`,
        payload
      ),
    onSuccess: (updated) => {
      queryClient.setQueryData(workflowKeys.detail(workflowId), updated);
      void queryClient.invalidateQueries({ queryKey: workflowKeys.lists() });
    },
  });
}
