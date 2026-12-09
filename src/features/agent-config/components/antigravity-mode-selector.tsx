"use client";

import { Globe, Terminal } from "lucide-react";
import type { AntigravityConnectionMode } from "@/shared/api/schema";
import { Badge } from "@/shared/ui/badge";
import { cn } from "@/shared/lib/utils";

interface AntigravityModeSelectorProps {
  value: AntigravityConnectionMode;
  onChange: (mode: AntigravityConnectionMode) => void;
}

const MODE_OPTIONS: ReadonlyArray<{
  id: AntigravityConnectionMode;
  label: string;
  badge: string;
  description: string;
  icon: typeof Globe;
}> = [
  {
    id: "DirectApi",
    label: "Direct API (OAuth)",
    badge: "HTTP_API",
    description:
      "Read local OAuth credentials or supply a token to call Google Cloud Code API directly.",
    icon: Globe,
  },
  {
    id: "AgyCli",
    label: "Agy CLI (Local Binary)",
    badge: "CLI_BINARY",
    description:
      "Run local agy commands for quota checks (agy usage --json) and headless agent execution — no direct HTTP API calls.",
    icon: Terminal,
  },
];

export function AntigravityModeSelector({
  value,
  onChange,
}: AntigravityModeSelectorProps) {
  return (
    <div className="space-y-2">
      <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-term-silver">
        Connection &amp; Execution Mode *
      </span>
      <div
        role="group"
        aria-label="Google Antigravity connection and execution mode"
        className="grid gap-3 md:grid-cols-2"
      >
        {MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = value === option.id;

          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(option.id)}
              className={cn(
                "flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
                isSelected
                  ? "border-phosphor bg-emerald-500/12 ring-1 ring-emerald-500/35"
                  : "border-term-control bg-term-void hover:border-phosphor/40 hover:bg-term-elevated"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                  isSelected
                    ? "border-emerald-500/40 bg-emerald-500/15 text-phosphor-bright"
                    : "border-term-border bg-term-surface text-term-muted"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-sm font-semibold",
                      isSelected ? "text-term-bright" : "text-term-text"
                    )}
                  >
                    {option.label}
                  </span>
                  <Badge variant={isSelected ? "success" : "default"}>
                    {option.badge}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-term-muted">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
