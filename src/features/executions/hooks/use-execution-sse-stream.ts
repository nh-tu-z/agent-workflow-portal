"use client";

import { useEffect } from "react";
import { apiClient } from "@/shared/api/client";
import type { ExecutionStreamEventDto } from "@/shared/api/schema";
import { useWorkflowStudioStore } from "@/features/workflow-studio/store/use-workflow-studio-store";

export function useExecutionSseStream(streamPath: string | null) {
  const applyStreamEvent = useWorkflowStudioStore((s) => s.applyStreamEvent);

  useEffect(() => {
    if (!streamPath) return;

    const fullUrl = apiClient.getSseUrl(streamPath);
    const eventSource = new EventSource(fullUrl);

    const eventTypes: ExecutionStreamEventDto["eventType"][] = [
      "run.started",
      "node.started",
      "node.delta",
      "node.completed",
      "node.approval_required",
      "node.approved",
      "run.completed",
      "run.failed",
    ];

    const listeners = eventTypes.map((type) => {
      const handler = (event: MessageEvent<string>) => {
        try {
          const parsed = JSON.parse(event.data) as ExecutionStreamEventDto;
          applyStreamEvent(parsed);

          if (type === "run.completed" || type === "run.failed") {
            eventSource.close();
          }
        } catch {
          // Ignore malformed event frame
        }
      };

      eventSource.addEventListener(type, handler as EventListener);
      return { type, handler };
    });

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      listeners.forEach(({ type, handler }) => {
        eventSource.removeEventListener(type, handler as EventListener);
      });
      eventSource.close();
    };
  }, [streamPath, applyStreamEvent]);
}
