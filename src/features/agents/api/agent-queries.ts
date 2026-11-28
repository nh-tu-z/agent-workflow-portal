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

const FALLBACK_AGENTS: AgentDto[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Architect Planner Agent",
    role: "Lead Solution Architect",
    description:
      "Decomposes complex user objectives into structured DAG tasks and execution milestones.",
    modelProvider: "OpenAI",
    modelId: "gpt-4o",
    systemPrompt:
      "You are a senior software and AI systems architect. Break down requests into clear, verifiable steps.",
    temperature: 0.2,
    maxTokens: 4096,
    isActive: true,
    tools: ["web_search", "schema_validator"],
    createdAtUtc: new Date().toISOString(),
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Deep Research Agent",
    role: "Technical Knowledge Synthesizer",
    description:
      "Performs multi-source documentation lookup, code synthesis, and citation verification.",
    modelProvider: "Anthropic",
    modelId: "claude-3-7-sonnet",
    systemPrompt:
      "You are an expert technical researcher. Always ground findings in official documentation and industry benchmarks.",
    temperature: 0.3,
    maxTokens: 8192,
    isActive: true,
    tools: ["doc_retriever", "code_analyzer"],
    createdAtUtc: new Date().toISOString(),
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Quality & Security Critic",
    role: "Automated QA & Guardrail Reviewer",
    description:
      "Audits generated artifacts for security compliance, performance bottlenecks, and edge cases.",
    modelProvider: "Google",
    modelId: "gemini-2.5-pro",
    systemPrompt:
      "Review outputs critically against OWASP, Clean Architecture, and production reliability standards.",
    temperature: 0.1,
    maxTokens: 4096,
    isActive: true,
    tools: ["security_scanner", "policy_checker"],
    createdAtUtc: new Date().toISOString(),
  },
];

export function useAgentsListQuery() {
  return useQuery({
    queryKey: agentKeys.lists(),
    queryFn: async () => {
      try {
        return await apiClient.get<AgentDto[]>("/api/v1/agents");
      } catch {
        return FALLBACK_AGENTS;
      }
    },
  });
}

export function useCreateAgentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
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
    mutationFn: (id: string) => apiClient.delete(`/api/v1/agents/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}
