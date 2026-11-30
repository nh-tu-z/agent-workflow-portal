"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import {
  useToastStore,
  type ToastItem,
} from "@/shared/stores/use-toast-store";
import { Badge } from "./badge";
import { Button } from "./button";
import { cn } from "@/shared/lib/utils";

function ToastCard({ item }: { item: ToastItem }) {
  const dismissToast = useToastStore((s) => s.dismissToast);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || item.durationMs <= 0) return;

    const timer = window.setTimeout(() => {
      dismissToast(item.id);
    }, item.durationMs);

    return () => window.clearTimeout(timer);
  }, [item.id, item.durationMs, item.createdAt, isPaused, dismissToast]);

  const isAssertive = item.variant === "error";

  return (
    <div
      role={isAssertive ? "alert" : "status"}
      aria-live={isAssertive ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={cn(
        "pointer-events-auto flex w-full max-w-md items-start justify-between gap-3 rounded-lg border bg-term-surface p-3.5 transition-colors duration-150",
        item.variant === "error" && "border-red-500/45",
        item.variant === "warning" && "border-yellow-400/40",
        item.variant === "success" && "border-emerald-500/40",
        item.variant === "info" && "border-teal-400/40"
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
            item.variant === "error" &&
              "border-red-500/35 bg-red-500/10 text-red-400",
            item.variant === "warning" &&
              "border-yellow-400/35 bg-yellow-400/10 text-yellow-400",
            item.variant === "success" &&
              "border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright",
            item.variant === "info" &&
              "border-teal-400/35 bg-teal-400/10 text-tealSig"
          )}
        >
          {item.variant === "error" ? (
            <AlertCircle className="h-4 w-4" />
          ) : item.variant === "warning" ? (
            <AlertTriangle className="h-4 w-4" />
          ) : item.variant === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Info className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="font-mono text-xs font-semibold text-term-bright">
              {item.title}
            </p>
            {item.code && (
              <Badge
                variant={
                  item.variant === "error"
                    ? "danger"
                    : item.variant === "warning"
                    ? "warning"
                    : item.variant === "success"
                    ? "success"
                    : "info"
                }
              >
                {item.code}
              </Badge>
            )}
            {item.count > 1 && (
              <Badge variant="default" className="tabular-nums">
                ×{item.count}
              </Badge>
            )}
          </div>

          {item.description && (
            <p className="font-sans text-xs leading-relaxed text-term-silver text-pretty">
              {item.description}
            </p>
          )}

          {item.action && (
            <div className="pt-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  item.action?.onClick();
                  dismissToast(item.id);
                }}
              >
                <span>{item.action.label}</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Dismiss notification"
        onClick={() => dismissToast(item.id)}
        className="h-7 w-7 shrink-0 text-term-muted hover:text-term-bright"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function TerminalToaster() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <section
      aria-label="System notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-md flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </section>
  );
}
