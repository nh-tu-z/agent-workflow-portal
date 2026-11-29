"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type {
  ResolveStepApprovalRequest,
  StartWorkflowRunAcceptedDto,
  WorkflowRunDto,
} from "@/shared/api/schema";

export const executionKeys = {
  all: ["executions"] as const,
  lists: (workflowId?: string) =>
    [...executionKeys.all, "list", workflowId ?? "all"] as const,
  detail: (runId: string) => [...executionKeys.all, "detail", runId] as const,
};

export function useWorkflowRunsListQuery(workflowId?: string) {
  return useQuery({
    queryKey: executionKeys.lists(workflowId),
    queryFn: async (): Promise<WorkflowRunDto[]> => {
      try {
        const query = workflowId ? `?workflowId=${workflowId}` : "";
        return await apiClient.get<WorkflowRunDto[]>(`/api/v1/runs${query}`);
      } catch {
        return [];
      }
    },
  });
}

export function useStartWorkflowRunMutation(workflowId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inputPayload: string) =>
      apiClient.post<StartWorkflowRunAcceptedDto, { inputPayload: string }>(
        `/api/v1/workflows/${workflowId}/runs`,
        { inputPayload }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: executionKeys.all });
    },
  });
}

export function useResolveStepApprovalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      runId,
      nodeId,
      approved,
      comment,
    }: {
      runId: string;
      nodeId: string;
      approved: boolean;
      comment?: string;
    }) =>
      apiClient.post<WorkflowRunDto, ResolveStepApprovalRequest>(
        `/api/v1/runs/${runId}/steps/${encodeURIComponent(nodeId)}/approval`,
        { approved, comment }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: executionKeys.all });
    },
  });
}
