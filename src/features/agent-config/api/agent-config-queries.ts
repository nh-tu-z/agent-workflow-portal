"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type {
  AgentAccountTokenUsageDto,
  AgentConnectionConfigDto,
  AgentConnectionTestResultDto,
  AgentProviderMetadataDto,
  AgentUsageSummaryDto,
  UpsertAgentConnectionConfigRequest,
} from "@/shared/api/schema";

export const agentConfigKeys = {
  all: ["agent-configs"] as const,
  providers: () => [...agentConfigKeys.all, "providers"] as const,
  active: () => [...agentConfigKeys.all, "active"] as const,
  usage: () => [...agentConfigKeys.all, "active-usage"] as const,
  tokenUsage: () => [...agentConfigKeys.all, "active-token-usage"] as const,
};

export const FALLBACK_AGENT_PROVIDERS: AgentProviderMetadataDto[] = [
  {
    providerType: "Antigravity",
    displayName: "Google Antigravity",
    vendor: "Google DeepMind",
    description:
      "Connect to Google Antigravity via Direct OAuth API (state.vscdb, CLI token, or manual credentials) or local Agy CLI binary subprocess.",
    isSupported: true,
    statusBadge: "Supported",
  },
  {
    providerType: "Claude",
    displayName: "Anthropic Claude",
    vendor: "Anthropic",
    description:
      "Claude Code & Anthropic Max/Pro subscription integration. Planned for upcoming research phase.",
    isSupported: false,
    statusBadge: "Researching",
  },
  {
    providerType: "Cursor",
    displayName: "Cursor AI",
    vendor: "Anysphere",
    description:
      "Cursor IDE subscription & fast request quota integration. Planned for upcoming research phase.",
    isSupported: false,
    statusBadge: "Researching",
  },
  {
    providerType: "GitHubCopilot",
    displayName: "GitHub Copilot",
    vendor: "GitHub / Microsoft",
    description:
      "GitHub Copilot Enterprise & Pro seat quota integration. Planned for upcoming research phase.",
    isSupported: false,
    statusBadge: "Researching",
  },
  {
    providerType: "Codex",
    displayName: "OpenAI Codex",
    vendor: "OpenAI",
    description:
      "OpenAI Codex CLI & ChatGPT Pro/Plus coding agent integration. Planned for upcoming research phase.",
    isSupported: false,
    statusBadge: "Researching",
  },
];

export function useSupportedAgentProvidersQuery() {
  return useQuery({
    queryKey: agentConfigKeys.providers(),
    queryFn: async () => {
      try {
        return await apiClient.get<AgentProviderMetadataDto[]>(
          "/api/v1/agent-configs/providers"
        );
      } catch {
        return FALLBACK_AGENT_PROVIDERS;
      }
    },
    staleTime: 10 * 60 * 1000,
  });
}

export function useActiveAgentConfigQuery() {
  return useQuery({
    queryKey: agentConfigKeys.active(),
    queryFn: () =>
      apiClient.get<AgentConnectionConfigDto | null>(
        "/api/v1/agent-configs/active"
      ),
    retry: false,
  });
}

export function useCreateAgentConfigMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Create AI Agent Config" },
    mutationFn: (payload: UpsertAgentConnectionConfigRequest) =>
      apiClient.post<
        AgentConnectionConfigDto,
        UpsertAgentConnectionConfigRequest
      >("/api/v1/agent-configs", payload),
    onSuccess: (created) => {
      queryClient.setQueryData(agentConfigKeys.active(), created);
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.all });
    },
  });
}

export function useUpdateAgentConfigMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Update AI Agent Config" },
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpsertAgentConnectionConfigRequest;
    }) =>
      apiClient.put<
        AgentConnectionConfigDto,
        UpsertAgentConnectionConfigRequest
      >(`/api/v1/agent-configs/${id}`, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(agentConfigKeys.active(), updated);
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.all });
    },
  });
}

export function useDeleteAgentConfigMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Delete AI Agent Config" },
    mutationFn: (id: string) =>
      apiClient.delete(`/api/v1/agent-configs/${id}`),
    onSuccess: () => {
      queryClient.setQueryData(agentConfigKeys.active(), null);
      queryClient.setQueryData(agentConfigKeys.usage(), null);
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.all });
    },
  });
}

export function useTestSavedAgentConnectionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Connection Test Failed" },
    mutationFn: (id: string) =>
      apiClient.post<AgentConnectionTestResultDto>(
        `/api/v1/agent-configs/${id}/test`
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.active() });
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.usage() });
    },
  });
}

export function useTestPreviewAgentConnectionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Connection Preview Test Failed" },
    mutationFn: (payload: UpsertAgentConnectionConfigRequest) =>
      apiClient.post<
        AgentConnectionTestResultDto,
        UpsertAgentConnectionConfigRequest
      >("/api/v1/agent-configs/test-preview", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.active() });
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.usage() });
    },
  });
}

export function useActiveAgentUsageQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: agentConfigKeys.usage(),
    queryFn: () =>
      apiClient.get<AgentUsageSummaryDto>(
        "/api/v1/agent-configs/active/usage"
      ),
    enabled: options?.enabled ?? true,
    // Recommended 5-15 minute background polling interval from 001-antigravity-usage-checking.md Section 5.2
    staleTime: 2 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: false,
  });
}

export function useRefreshActiveAgentUsageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Quota Refresh Failed" },
    mutationFn: () =>
      apiClient.get<AgentUsageSummaryDto>(
        "/api/v1/agent-configs/active/usage?forceRefresh=true"
      ),
    onSuccess: (freshUsage) => {
      queryClient.setQueryData(agentConfigKeys.usage(), freshUsage);
      if (freshUsage.tokenUsage) {
        queryClient.setQueryData(
          agentConfigKeys.tokenUsage(),
          freshUsage.tokenUsage
        );
      }
      void queryClient.invalidateQueries({ queryKey: agentConfigKeys.active() });
    },
  });
}

export function useActiveAccountTokenUsageQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: agentConfigKeys.tokenUsage(),
    queryFn: () =>
      apiClient.get<AgentAccountTokenUsageDto>(
        "/api/v1/agent-configs/active/token-usage"
      ),
    enabled: options?.enabled ?? true,
    staleTime: 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
    retry: false,
  });
}

export function useRefreshActiveAccountTokenUsageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Token Telemetry Scan Failed" },
    mutationFn: () =>
      apiClient.get<AgentAccountTokenUsageDto>(
        "/api/v1/agent-configs/active/token-usage?forceRefresh=true"
      ),
    onSuccess: (freshTokens) => {
      queryClient.setQueryData(agentConfigKeys.tokenUsage(), freshTokens);
    },
  });
}
