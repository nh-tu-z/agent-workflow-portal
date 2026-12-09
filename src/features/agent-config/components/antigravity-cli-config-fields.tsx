"use client";

import { AlertTriangle, ShieldCheck, Terminal } from "lucide-react";
import type { AgyCliExecutionMode } from "@/shared/api/schema";
import { Badge } from "@/shared/ui/badge";
import { Checkbox } from "@/shared/ui/checkbox";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { cn } from "@/shared/lib/utils";

interface AntigravityCliConfigFieldsProps {
  cliExecutablePath: string;
  onCliExecutablePathChange: (value: string) => void;
  cliExecutionMode: AgyCliExecutionMode;
  onCliExecutionModeChange: (value: AgyCliExecutionMode) => void;
  cliWorkingDirectory: string;
  onCliWorkingDirectoryChange: (value: string) => void;
  cliTimeoutSeconds: number;
  onCliTimeoutSecondsChange: (value: number) => void;
  cliSandboxEnabled: boolean;
  onCliSandboxEnabledChange: (value: boolean) => void;
  cliSkipPermissions: boolean;
  onCliSkipPermissionsChange: (value: boolean) => void;
}

const EXECUTION_MODES: ReadonlyArray<{
  id: AgyCliExecutionMode;
  label: string;
  hint: string;
}> = [
  { id: "plan", label: "Plan", hint: "Read-only planning" },
  { id: "accept-edits", label: "Accept Edits", hint: "Approve file edits" },
  { id: "auto", label: "Auto", hint: "Full autonomous turn" },
];

export function AntigravityCliConfigFields({
  cliExecutablePath,
  onCliExecutablePathChange,
  cliExecutionMode,
  onCliExecutionModeChange,
  cliWorkingDirectory,
  onCliWorkingDirectoryChange,
  cliTimeoutSeconds,
  onCliTimeoutSecondsChange,
  cliSandboxEnabled,
  onCliSandboxEnabledChange,
  cliSkipPermissions,
  onCliSkipPermissionsChange,
}: AntigravityCliConfigFieldsProps) {
  const effectiveBinary = cliExecutablePath.trim() || "agy";
  const effectiveTimeout = Number.isFinite(cliTimeoutSeconds)
    ? Math.max(10, Math.min(600, cliTimeoutSeconds))
    : 120;
  const trimmedWorkingDir = cliWorkingDirectory.trim();

  const execCommandPreview = [
    effectiveBinary,
    '-p "<prompt>"',
    "--output-format stream-json",
    `--mode ${cliExecutionMode}`,
    `--print-timeout ${effectiveTimeout}s`,
    "--disable-slash-commands",
    cliSandboxEnabled ? "--sandbox" : null,
    cliSkipPermissions ? "--dangerously-skip-permissions" : null,
    trimmedWorkingDir ? `--add-dir "${trimmedWorkingDir}"` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-5">
      {/* Binary & Timeout */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label
            htmlFor="agy-cli-executable-path"
            className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
          >
            CLI Executable Path
          </Label>
          <Input
            id="agy-cli-executable-path"
            className="font-mono text-xs"
            placeholder="agy (auto-resolve from $PATH) or /Users/.../.local/bin/agy"
            value={cliExecutablePath}
            onChange={(e) => onCliExecutablePathChange(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-term-muted">
            Leave blank or enter <code className="font-mono text-term-text">agy</code> to
            resolve from <code className="font-mono text-term-text">$PATH</code> /{" "}
            <code className="font-mono text-term-text">~/.local/bin</code>.
          </p>
        </div>

        <div>
          <Label
            htmlFor="agy-cli-timeout"
            className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
          >
            Command Timeout (Seconds) *
          </Label>
          <Input
            id="agy-cli-timeout"
            type="number"
            min={10}
            max={600}
            step={5}
            className="font-mono text-xs tabular-nums"
            value={cliTimeoutSeconds}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10);
              onCliTimeoutSecondsChange(Number.isNaN(parsed) ? 120 : parsed);
            }}
            required
          />
          <p className="mt-1.5 text-xs text-term-muted">
            Bounds <code className="font-mono text-term-text">--print-timeout</code>{" "}
            (10–600s). Quota checks use at least 45s for CLI cold start.
          </p>
        </div>
      </div>

      {/* Execution Mode & Working Directory */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block font-mono text-xs font-medium text-term-silver">
            Default Execution Mode (<code className="text-phosphor-bright">--mode</code>) *
          </span>
          <div className="grid grid-cols-3 gap-2">
            {EXECUTION_MODES.map((mode) => {
              const active = cliExecutionMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCliExecutionModeChange(mode.id)}
                  title={mode.hint}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-md border px-2.5 py-2 text-center font-mono text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
                    active
                      ? "border-phosphor bg-emerald-500/15 text-phosphor-bright"
                      : "border-term-control bg-term-void text-term-silver hover:border-phosphor/40 hover:bg-term-elevated hover:text-term-bright"
                  )}
                >
                  <span className="truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-term-muted">
            Controls autonomy level passed to headless workflow agent runs.
          </p>
        </div>

        <div>
          <Label
            htmlFor="agy-cli-working-dir"
            className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
          >
            Default Working Directory (Optional)
          </Label>
          <Input
            id="agy-cli-working-dir"
            className="font-mono text-xs"
            placeholder="e.g. /Users/dev/my-project (optional)"
            value={cliWorkingDirectory}
            onChange={(e) => onCliWorkingDirectoryChange(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-term-muted">
            Passed via <code className="font-mono text-term-text">--add-dir</code> when a
            workflow run does not specify a workspace path.
          </p>
        </div>
      </div>

      {/* Safety & Sandbox Policy */}
      <div className="space-y-3 rounded-md border border-term-border bg-term-void p-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-term-bright">
          <ShieldCheck className="h-4 w-4 shrink-0 text-phosphor-bright" />
          <span>Safety &amp; Sandbox Policy</span>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="agy-cli-sandbox"
            className="flex cursor-pointer items-start gap-3 text-xs"
          >
            <Checkbox
              id="agy-cli-sandbox"
              checked={cliSandboxEnabled}
              onCheckedChange={(checked) =>
                onCliSandboxEnabledChange(checked === true)
              }
              className="mt-0.5"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-medium text-term-text">
                  Enable Terminal Sandbox (<code>--sandbox</code>)
                </span>
                <Badge variant="success">RECOMMENDED</Badge>
              </div>
              <p className="text-term-muted">
                Restricts terminal commands executed by the CLI to workspace-scoped
                sandbox boundaries.
              </p>
            </div>
          </label>

          <label
            htmlFor="agy-cli-skip-permissions"
            className="flex cursor-pointer items-start gap-3 text-xs"
          >
            <Checkbox
              id="agy-cli-skip-permissions"
              checked={cliSkipPermissions}
              onCheckedChange={(checked) =>
                onCliSkipPermissionsChange(checked === true)
              }
              className="mt-0.5"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-medium text-term-text">
                  Auto-Approve Tool Permissions (
                  <code>--dangerously-skip-permissions</code>)
                </span>
                <Badge variant="warning">ELEVATED</Badge>
              </div>
              <p className="text-term-muted">
                Bypasses interactive tool approval prompts during automated DAG runs.
                Keep disabled unless running inside a trusted sandbox.
              </p>
            </div>
          </label>

          {cliSkipPermissions && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-yellow-400/35 bg-yellow-400/10 p-3 text-xs text-yellow-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
              <p className="leading-relaxed">
                <strong className="font-mono font-semibold text-yellow-300">
                  ELEVATED_PERMISSIONS_ACTIVE:
                </strong>{" "}
                Workflow nodes will execute CLI tool calls without confirmation prompts.
                Ensure <code className="font-mono text-yellow-100">--sandbox</code> stays
                enabled or restrict the working directory.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Command Preview */}
      <div className="space-y-2 rounded-md border border-term-border bg-term-void p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-term-silver">
            <Terminal className="h-3.5 w-3.5 text-teal-400" />
            <span>CLI COMMAND PREVIEW (NO DIRECT HTTP API CALLS)</span>
          </div>
          <Badge variant="info">SUBPROCESS</Badge>
        </div>
        <div className="space-y-1.5 font-mono text-xs text-term-text">
          <div className="flex items-start gap-2 rounded-sm border border-term-border/80 bg-term-surface px-2.5 py-1.5">
            <span className="shrink-0 font-semibold text-teal-300">CHECK</span>
            <code className="break-all text-term-bright">
              {effectiveBinary} --version &amp;&amp; {effectiveBinary} usage --json
            </code>
          </div>
          <div className="flex items-start gap-2 rounded-sm border border-term-border/80 bg-term-surface px-2.5 py-1.5">
            <span className="shrink-0 font-semibold text-phosphor-bright">EXEC&nbsp;</span>
            <code className="break-all text-term-bright">{execCommandPreview}</code>
          </div>
        </div>
        <p className="text-xs text-term-muted">
          Requires an authenticated local <code className="font-mono text-term-text">agy</code>{" "}
          session under the same OS user running the .NET Orchestrator. If not signed in,
          run <code className="font-mono text-term-text">agy</code> once in your terminal.
        </p>
      </div>
    </div>
  );
}
