"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type { AgentDto, UpsertAgentRequest } from "@/shared/api/schema";

export const agentKeys = {
  all: ["agents"] as const,
  lists: () => [...agentKeys.all, "list"] as const,
  details: () => [...agentKeys.all, "detail"] as const,
  detail: (id: string) => [...agentKeys.details(), id] as const,
};

export function useAgentsListQuery() {
  return useQuery({
    queryKey: agentKeys.lists(),
    queryFn: () => apiClient.get<AgentDto[]>("/api/v1/agents"),
    retry: false,
  });
}

export function useCreateAgentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Register Agent" },
    mutationFn: (payload: UpsertAgentRequest) =>
      apiClient.post<AgentDto, UpsertAgentRequest>("/api/v1/agents", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

export function useDeleteAgentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Delete Agent" },
    mutationFn: (id: string) => apiClient.delete(`/api/v1/agents/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}
