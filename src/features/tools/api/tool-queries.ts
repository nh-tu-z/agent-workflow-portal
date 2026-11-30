"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type {
  McpConnectionTestResultDto,
  McpServerDto,
  McpToolSyncResultDto,
  RegisterCustomToolRequest,
  RegisteredToolDto,
  ToolCategory,
  ToolInvocationOutcomeDto,
  ToolOutputPageResultDto,
  ToolRiskLevel,
  ToolSourceType,
  UpdateToolGovernanceRequest,
  UpsertMcpServerRequest,
} from "@/shared/api/schema";

export const mcpAndToolKeys = {
  all: ["mcp-and-tools"] as const,
  mcpServers: () => [...mcpAndToolKeys.all, "mcp-servers"] as const,
  tools: (filters?: {
    category?: ToolCategory | "All";
    riskLevel?: ToolRiskLevel | "All";
    sourceType?: ToolSourceType | "All";
    search?: string;
  }) => [...mcpAndToolKeys.all, "tools", filters ?? {}] as const,
  pagedOutput: (cursor: string, page: number) =>
    [...mcpAndToolKeys.all, "paged-output", cursor, page] as const,
};

const fallbackTools: RegisteredToolDto[] = [
  {
    id: "fallback-tool-1",
    uniqueName: "web_search",
    displayName: "Web & Documentation Search",
    description:
      "Read-only retrieval tool that searches indexed technical documentation and architecture references.",
    sourceType: "BuiltIn",
    category: "Data",
    riskLevel: "Low",
    requiresApproval: false,
    maxOutputTokens: 25000,
    inputJsonSchema:
      '{"type":"object","properties":{"query":{"type":"string"},"topK":{"type":"integer","default":5}},"required":["query"]}',
    isEnabled: true,
    createdAtUtc: new Date().toISOString(),
  },
  {
    id: "fallback-tool-2",
    uniqueName: "doc_retriever",
    displayName: "Knowledge Base Document Retriever",
    description:
      "Fetches technical specifications and benchmark datasets with automatic 25k token pagination protection.",
    sourceType: "BuiltIn",
    category: "Data",
    riskLevel: "Low",
    requiresApproval: false,
    maxOutputTokens: 25000,
    inputJsonSchema:
      '{"type":"object","properties":{"topic":{"type":"string"},"simulateLargeDataset":{"type":"boolean"}},"required":["topic"]}',
    isEnabled: true,
    createdAtUtc: new Date().toISOString(),
  },
  {
    id: "fallback-tool-3",
    uniqueName: "git_branch_writer",
    displayName: "Git Feature Branch & Patch Writer",
    description:
      "Action tool with reversible side-effects: creates a feature branch or writes staged patch files in the workspace.",
    sourceType: "BuiltIn",
    category: "Action",
    riskLevel: "Medium",
    requiresApproval: false,
    maxOutputTokens: 16000,
    inputJsonSchema:
      '{"type":"object","properties":{"branchName":{"type":"string"},"patchSummary":{"type":"string"}},"required":["branchName"]}',
    isEnabled: true,
    createdAtUtc: new Date().toISOString(),
  },
  {
    id: "fallback-tool-4",
    uniqueName: "production_db_migration_executor",
    displayName: "Production Database Migration & Destructive SQL Executor",
    description:
      "High-risk action tool that executes DDL/DML migrations. Enforces HITL WaitingForApproval safeguard before execution.",
    sourceType: "BuiltIn",
    category: "Action",
    riskLevel: "High",
    requiresApproval: true,
    maxOutputTokens: 25000,
    inputJsonSchema:
      '{"type":"object","properties":{"environment":{"type":"string","default":"production"},"sqlStatement":{"type":"string"}},"required":["sqlStatement"]}',
    isEnabled: true,
    createdAtUtc: new Date().toISOString(),
  },
];

export function useMcpServersListQuery() {
  return useQuery({
    queryKey: mcpAndToolKeys.mcpServers(),
    queryFn: async (): Promise<McpServerDto[]> => {
      try {
        return await apiClient.get<McpServerDto[]>("/api/v1/mcp-servers");
      } catch {
        return [];
      }
    },
  });
}

export function useCreateMcpServerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "Failed to Connect MCP Server" },
    mutationFn: (payload: UpsertMcpServerRequest) =>
      apiClient.post<McpServerDto, UpsertMcpServerRequest>(
        "/api/v1/mcp-servers",
        payload
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useDeleteMcpServerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "Failed to Remove MCP Server" },
    mutationFn: (id: string) =>
      apiClient.delete<void>(`/api/v1/mcp-servers/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useTestMcpServerConnectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "MCP Server Diagnostic Failed" },
    mutationFn: (id: string) =>
      apiClient.post<McpConnectionTestResultDto, Record<string, never>>(
        `/api/v1/mcp-servers/${id}/test`,
        {}
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: mcpAndToolKeys.mcpServers(),
      });
    },
  });
}

export function useSyncMcpServerToolsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "MCP Tool Sync Failed" },
    mutationFn: (id: string) =>
      apiClient.post<McpToolSyncResultDto, Record<string, never>>(
        `/api/v1/mcp-servers/${id}/sync-tools`,
        {}
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useRegisteredToolsListQuery(filters?: {
  category?: ToolCategory | "All";
  riskLevel?: ToolRiskLevel | "All";
  sourceType?: ToolSourceType | "All";
  search?: string;
}) {
  return useQuery({
    queryKey: mcpAndToolKeys.tools(filters),
    queryFn: async (): Promise<RegisteredToolDto[]> => {
      try {
        const params = new URLSearchParams();
        if (filters?.category && filters.category !== "All") {
          params.set("category", filters.category);
        }
        if (filters?.riskLevel && filters.riskLevel !== "All") {
          params.set("riskLevel", filters.riskLevel);
        }
        if (filters?.sourceType && filters.sourceType !== "All") {
          params.set("sourceType", filters.sourceType);
        }
        if (filters?.search?.trim()) {
          params.set("search", filters.search.trim());
        }
        const qs = params.toString() ? `?${params.toString()}` : "";
        return await apiClient.get<RegisteredToolDto[]>(`/api/v1/tools${qs}`);
      } catch {
        return fallbackTools;
      }
    },
  });
}

export function useRegisterCustomToolMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "Failed to Register Tool" },
    mutationFn: (payload: RegisterCustomToolRequest) =>
      apiClient.post<RegisteredToolDto, RegisterCustomToolRequest>(
        "/api/v1/tools",
        payload
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useUpdateToolGovernanceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "Failed to Update Tool Governance" },
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateToolGovernanceRequest;
    }) =>
      apiClient.put<RegisteredToolDto, UpdateToolGovernanceRequest>(
        `/api/v1/tools/${id}/governance`,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useDeleteRegisteredToolMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorTitle: "Failed to Delete Registered Tool" },
    mutationFn: (id: string) => apiClient.delete<void>(`/api/v1/tools/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mcpAndToolKeys.all });
    },
  });
}

export function useInvokeToolPreviewMutation() {
  return useMutation({
    meta: { errorTitle: "Tool Preview Invocation Failed" },
    mutationFn: ({
      uniqueName,
      argumentsJson,
    }: {
      uniqueName: string;
      argumentsJson: string;
    }) =>
      apiClient.post<ToolInvocationOutcomeDto, { argumentsJson: string }>(
        `/api/v1/tools/${encodeURIComponent(uniqueName)}/invoke`,
        { argumentsJson }
      ),
  });
}

export function useReadToolOutputPageMutation() {
  return useMutation({
    meta: { errorTitle: "Failed to Load Paginated Tool Output" },
    mutationFn: ({ cursor, page }: { cursor: string; page: number }) =>
      apiClient.get<ToolOutputPageResultDto>(
        `/api/v1/tools/paged-output/${encodeURIComponent(cursor)}?page=${page}`
      ),
  });
}
