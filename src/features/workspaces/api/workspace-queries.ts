"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import type {
  CreateWorkspaceRequest,
  LocalDirectoryBrowseResultDto,
  UpdateWorkspaceRequest,
  WorkspaceDto,
  WorkspaceSessionsSummaryDto,
} from "@/shared/api/schema";

export const workspaceKeys = {
  all: ["workspaces"] as const,
  list: () => [...workspaceKeys.all, "list"] as const,
  detail: (id: string) => [...workspaceKeys.all, "detail", id] as const,
  sessions: (id: string, search?: string) =>
    [...workspaceKeys.all, "sessions", id, search ?? ""] as const,
  browse: (path?: string) =>
    [...workspaceKeys.all, "browse", path ?? ""] as const,
};

export function useWorkspacesQuery() {
  return useQuery({
    queryKey: workspaceKeys.list(),
    queryFn: () => apiClient.get<WorkspaceDto[]>("/api/v1/workspaces"),
    staleTime: 30 * 1000,
  });
}

export function useWorkspaceSessionsQuery(
  workspaceId: string | null,
  options?: { search?: string; enabled?: boolean }
) {
  const trimmedSearch = options?.search?.trim() || "";

  return useQuery({
    queryKey: workspaceKeys.sessions(workspaceId ?? "", trimmedSearch),
    queryFn: () => {
      const params = new URLSearchParams();
      if (trimmedSearch) {
        params.set("search", trimmedSearch);
      }
      const queryString = params.toString();
      const suffix = queryString ? `?${queryString}` : "";
      return apiClient.get<WorkspaceSessionsSummaryDto>(
        `/api/v1/workspaces/${workspaceId}/sessions${suffix}`
      );
    },
    enabled: Boolean(workspaceId) && (options?.enabled ?? true),
    staleTime: 30 * 1000,
  });
}

export function useRefreshWorkspaceSessionsMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Refresh Workspace Sessions" },
    mutationFn: () =>
      apiClient.get<WorkspaceSessionsSummaryDto>(
        `/api/v1/workspaces/${workspaceId}/sessions?forceRefresh=true`
      ),
    onSuccess: (fresh) => {
      queryClient.setQueryData(workspaceKeys.sessions(workspaceId, ""), fresh);
      void queryClient.invalidateQueries({
        queryKey: workspaceKeys.list(),
      });
    },
  });
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Register Workspace" },
    mutationFn: (payload: CreateWorkspaceRequest) =>
      apiClient.post<WorkspaceDto, CreateWorkspaceRequest>(
        "/api/v1/workspaces",
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.list() });
    },
  });
}

export function useUpdateWorkspaceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Update Workspace" },
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateWorkspaceRequest;
    }) =>
      apiClient.put<WorkspaceDto, UpdateWorkspaceRequest>(
        `/api/v1/workspaces/${id}`,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    },
  });
}

export function useDeleteWorkspaceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Failed to Delete Workspace" },
    mutationFn: (id: string) => apiClient.delete(`/api/v1/workspaces/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.list() });
    },
  });
}

export function useBrowseLocalDirectoriesQuery(
  path?: string,
  enabled = true
) {
  return useQuery({
    queryKey: workspaceKeys.browse(path),
    queryFn: () => {
      const suffix = path ? `?path=${encodeURIComponent(path)}` : "";
      return apiClient.get<LocalDirectoryBrowseResultDto>(
        `/api/v1/workspaces/browse${suffix}`
      );
    },
    enabled,
    staleTime: 10 * 1000,
    retry: false,
  });
}

