import { env } from "@/shared/config/env";
import type { ProblemDetails } from "./schema";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errorCode?: string;
  public readonly detail?: string;
  public readonly validationErrors?: Record<string, string[]>;

  constructor(problem: ProblemDetails) {
    super(problem.detail || problem.title || "API Request Failed");
    this.name = "ApiClientError";
    this.status = problem.status;
    this.errorCode = problem.errorCode;
    this.detail = problem.detail;
    this.validationErrors = problem.errors;
  }
}

/**
 * Auth Seam Interceptor (Phase 001: No-Op).
 * In Phase 002+, inject Bearer JWT token here without changing any feature slice API calls.
 */
function applyAuthSeamHeaders(headers: Headers): void {
  // Future Phase 002+: headers.set("Authorization", `Bearer ${token}`);
  headers.set("X-Portal-Client", "agent-workflow-portal/1.0.0");
}

async function request<TResponse>(
  path: string,
  options: RequestInit = {}
): Promise<TResponse> {
  const url = `${env.NEXT_PUBLIC_API_BASE_URL}${path}`;
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");
  applyAuthSeamHeaders(headers);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let problem: ProblemDetails = {
      title: response.statusText || "HTTP Error",
      status: response.status,
    };

    try {
      const parsed = (await response.json()) as Partial<ProblemDetails>;
      problem = {
        title: parsed.title || problem.title,
        status: parsed.status || response.status,
        detail: parsed.detail,
        errorCode: parsed.errorCode,
        errors: parsed.errors,
      };
    } catch {
      // Fallback if response body is not JSON
    }

    throw new ApiClientError(problem);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

export const apiClient = {
  get: <TResponse>(path: string, init?: RequestInit) =>
    request<TResponse>(path, { ...init, method: "GET" }),

  post: <TResponse, TBody = unknown>(path: string, body?: TBody, init?: RequestInit) =>
    request<TResponse>(path, {
      ...init,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <TResponse, TBody = unknown>(path: string, body?: TBody, init?: RequestInit) =>
    request<TResponse>(path, {
      ...init,
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <TResponse = void>(path: string, init?: RequestInit) =>
    request<TResponse>(path, { ...init, method: "DELETE" }),

  getSseUrl: (streamPath: string) =>
    `${env.NEXT_PUBLIC_API_BASE_URL}${streamPath}`,
};
