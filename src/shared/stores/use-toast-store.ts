"use client";

import { create } from "zustand";
import { formatApiError } from "@/shared/api/format-api-error";

export type ToastVariant = "error" | "warning" | "success" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  code?: string;
  dedupeKey?: string;
  durationMs: number;
  createdAt: number;
  count: number;
  action?: ToastAction;
}

export interface AddToastInput {
  variant?: ToastVariant;
  title: string;
  description?: string;
  code?: string;
  dedupeKey?: string;
  durationMs?: number;
  action?: ToastAction;
}

interface ToastState {
  toasts: ToastItem[];
  addToast: (input: AddToastInput) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

const MAX_VISIBLE_TOASTS = 4;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (input) => {
    const variant = input.variant ?? "info";
    const defaultDuration =
      variant === "error" ? 7000 : variant === "warning" ? 5500 : 4000;
    const durationMs = input.durationMs ?? defaultDuration;
    const dedupeKey =
      input.dedupeKey ??
      `${variant}:${input.code ?? ""}:${input.title}:${input.description ?? ""}`;

    let resolvedId = "";

    set((state) => {
      const existingIndex = state.toasts.findIndex(
        (t) => t.dedupeKey === dedupeKey
      );
      const existing =
        existingIndex !== -1 ? state.toasts[existingIndex] : undefined;

      if (existing) {
        resolvedId = existing.id;
        const updated: ToastItem = {
          ...existing,
          title: input.title,
          description: input.description ?? existing.description,
          code: input.code ?? existing.code,
          action: input.action ?? existing.action,
          durationMs,
          createdAt: Date.now(),
          count: existing.count + 1,
        };
        const next = [...state.toasts];
        next[existingIndex] = updated;
        return { toasts: next };
      }

      resolvedId = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const fresh: ToastItem = {
        id: resolvedId,
        variant,
        title: input.title,
        description: input.description,
        code: input.code,
        dedupeKey,
        durationMs,
        createdAt: Date.now(),
        count: 1,
        action: input.action,
      };

      return {
        toasts: [...state.toasts.slice(-(MAX_VISIBLE_TOASTS - 1)), fresh],
      };
    });

    return resolvedId;
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

export const toast = {
  show: (input: AddToastInput) => useToastStore.getState().addToast(input),

  error: (
    title: string,
    options?: {
      description?: string;
      code?: string;
      dedupeKey?: string;
      durationMs?: number;
      action?: ToastAction;
    }
  ) =>
    useToastStore.getState().addToast({
      variant: "error",
      title,
      ...options,
    }),

  apiError: (
    error: unknown,
    fallbackTitle = "Operation Failed",
    options?: {
      action?: ToastAction;
      durationMs?: number;
    }
  ) => {
    const formatted = formatApiError(error, fallbackTitle);
    return useToastStore.getState().addToast({
      variant: "error",
      title: formatted.title,
      description: formatted.description,
      code: formatted.code,
      dedupeKey: formatted.dedupeKey,
      action: options?.action,
      durationMs: options?.durationMs,
    });
  },

  warning: (
    title: string,
    options?: {
      description?: string;
      code?: string;
      dedupeKey?: string;
      durationMs?: number;
      action?: ToastAction;
    }
  ) =>
    useToastStore.getState().addToast({
      variant: "warning",
      title,
      ...options,
    }),

  success: (
    title: string,
    options?: {
      description?: string;
      code?: string;
      dedupeKey?: string;
      durationMs?: number;
      action?: ToastAction;
    }
  ) =>
    useToastStore.getState().addToast({
      variant: "success",
      title,
      ...options,
    }),

  info: (
    title: string,
    options?: {
      description?: string;
      code?: string;
      dedupeKey?: string;
      durationMs?: number;
      action?: ToastAction;
    }
  ) =>
    useToastStore.getState().addToast({
      variant: "info",
      title,
      ...options,
    }),

  dismiss: (id: string) => useToastStore.getState().dismissToast(id),
};
