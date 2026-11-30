import { ApiClientError } from "./client";
import { env } from "@/shared/config/env";

export interface FormattedApiError {
  title: string;
  description: string;
  code: string;
  dedupeKey: string;
}

/**
 * Normalizes raw .NET / fetch / RFC 9457 ProblemDetails errors into plain,
 * operator-friendly terminal diagnostics without leaking raw stack or TaskCanceled strings.
 */
export function formatPlainErrorMessage(rawMessage?: string | null): string {
  if (!rawMessage) {
    return "The request could not be completed. Please retry.";
  }

  const normalized = rawMessage.trim();
  const lower = normalized.toLowerCase();

  if (
    lower.includes("the operation was canceled") ||
    lower.includes("task was canceled") ||
    lower.includes("timed out") ||
    lower.includes("timeout")
  ) {
    if (lower.includes("google cloud code api")) {
      return "Timed out reaching Google Cloud Code API. Check your network connection or retry the connection test.";
    }
    return "Request timed out before the upstream service responded. Please retry.";
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("econnrefused")
  ) {
    const host = env.NEXT_PUBLIC_API_BASE_URL.replace(/^https?:\/\//, "");
    return `Cannot reach the .NET Orchestrator API at ${host}. Verify the backend server is running.`;
  }

  return normalized;
}

export function formatApiError(
  error: unknown,
  fallbackTitle = "Operation Failed"
): FormattedApiError {
  if (error instanceof ApiClientError) {
    const firstValidationError = error.validationErrors
      ? Object.values(error.validationErrors).flat()[0]
      : undefined;

    const rawDetail =
      firstValidationError || error.detail || error.message || fallbackTitle;
    const description = formatPlainErrorMessage(rawDetail);

    const isTimeout =
      rawDetail.toLowerCase().includes("canceled") ||
      rawDetail.toLowerCase().includes("timed out");

    const code =
      error.errorCode ||
      (isTimeout
        ? "UPSTREAM_TIMEOUT"
        : error.status
        ? `HTTP_${error.status}`
        : "API_ERROR");

    return {
      title: fallbackTitle,
      description,
      code,
      dedupeKey: `${code}:${description}`,
    };
  }

  if (error instanceof Error) {
    const description = formatPlainErrorMessage(error.message);
    const lower = error.message.toLowerCase();
    const isNetwork =
      lower.includes("failed to fetch") ||
      lower.includes("networkerror") ||
      lower.includes("econnrefused");

    const code = isNetwork ? "ORCHESTRATOR_OFFLINE" : "CLIENT_ERROR";

    return {
      title: isNetwork ? "Orchestrator Unreachable" : fallbackTitle,
      description,
      code,
      dedupeKey: `${code}:${description}`,
    };
  }

  return {
    title: fallbackTitle,
    description: "An unexpected error occurred while processing the request.",
    code: "UNKNOWN_ERROR",
    dedupeKey: `UNKNOWN_ERROR:${fallbackTitle}`,
  };
}
