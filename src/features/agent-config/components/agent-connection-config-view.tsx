"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileKey,
  KeyRound,
  Loader2,
  Lock,
  PlugZap,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
} from "lucide-react";
import {
  useActiveAgentConfigQuery,
  useCreateAgentConfigMutation,
  useDeleteAgentConfigMutation,
  useSupportedAgentProvidersQuery,
  useTestPreviewAgentConnectionMutation,
  useTestSavedAgentConnectionMutation,
  useUpdateAgentConfigMutation,
} from "../api/agent-config-queries";
import { AntigravityCliConfigFields } from "./antigravity-cli-config-fields";
import { AntigravityModeSelector } from "./antigravity-mode-selector";
import type {
  AgentConnectionTestResultDto,
  AgyCliExecutionMode,
  AiAgentProviderType,
  AntigravityConnectionMode,
  CredentialSourceType,
  UpsertAgentConnectionConfigRequest,
} from "@/shared/api/schema";
import { ApiClientError } from "@/shared/api/client";
import { formatPlainErrorMessage } from "@/shared/api/format-api-error";
import { toast } from "@/shared/stores/use-toast-store";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import { Label } from "@/shared/ui/label";

export function AgentConnectionConfigView() {
  const { data: providers = [] } = useSupportedAgentProvidersQuery();
  const { data: activeConfig, isLoading } = useActiveAgentConfigQuery();

  const createConfig = useCreateAgentConfigMutation();
  const updateConfig = useUpdateAgentConfigMutation();
  const deleteConfig = useDeleteAgentConfigMutation();
  const testSavedConnection = useTestSavedAgentConnectionMutation();
  const testPreviewConnection = useTestPreviewAgentConnectionMutation();

  const [selectedProvider, setSelectedProvider] =
    useState<AiAgentProviderType>("Antigravity");
  const [connectionMode, setConnectionMode] =
    useState<AntigravityConnectionMode>("DirectApi");
  const [displayName, setDisplayName] = useState(
    "Local Google Antigravity Account"
  );
  const [credentialSource, setCredentialSource] =
    useState<CredentialSourceType>("AutoLocalDetect");
  const [localCredentialPath, setLocalCredentialPath] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");
  const [gcpProjectId, setGcpProjectId] = useState("aicode-consumers");
  const [userAgentHeader, setUserAgentHeader] = useState(
    "antigravity/hub/2.24.0"
  );
  const [cliExecutablePath, setCliExecutablePath] = useState("agy");
  const [cliExecutionMode, setCliExecutionMode] =
    useState<AgyCliExecutionMode>("auto");
  const [cliWorkingDirectory, setCliWorkingDirectory] = useState("");
  const [cliTimeoutSeconds, setCliTimeoutSeconds] = useState(120);
  const [cliSandboxEnabled, setCliSandboxEnabled] = useState(true);
  const [cliSkipPermissions, setCliSkipPermissions] = useState(false);

  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [lastTestResult, setLastTestResult] =
    useState<AgentConnectionTestResultDto | null>(null);

  useEffect(() => {
    if (activeConfig) {
      setSelectedProvider(activeConfig.providerType);
      setConnectionMode(activeConfig.connectionMode ?? "DirectApi");
      setDisplayName(activeConfig.displayName);
      setCredentialSource(activeConfig.credentialSource);
      setLocalCredentialPath(activeConfig.localCredentialPath ?? "");
      setOauthClientId(activeConfig.oauthClientId ?? "");
      setGcpProjectId(activeConfig.gcpProjectId || "aicode-consumers");
      setUserAgentHeader(
        activeConfig.userAgentHeader || "antigravity/hub/2.24.0"
      );
      setCliExecutablePath(activeConfig.cliExecutablePath ?? "agy");
      setCliExecutionMode(activeConfig.cliExecutionMode ?? "auto");
      setCliWorkingDirectory(activeConfig.cliWorkingDirectory ?? "");
      setCliTimeoutSeconds(activeConfig.cliTimeoutSeconds ?? 120);
      setCliSandboxEnabled(activeConfig.cliSandboxEnabled ?? true);
      setCliSkipPermissions(activeConfig.cliSkipPermissions ?? false);
      setAccessToken("");
      setRefreshToken("");
    }
  }, [activeConfig]);

  const handleConnectionModeChange = (nextMode: AntigravityConnectionMode) => {
    setConnectionMode(nextMode);
    setFeedbackMessage(null);
    if (
      nextMode === "AgyCli" &&
      displayName.trim() === "Local Google Antigravity Account"
    ) {
      setDisplayName("Local Antigravity CLI (agy)");
    } else if (
      nextMode === "DirectApi" &&
      displayName.trim() === "Local Antigravity CLI (agy)"
    ) {
      setDisplayName("Local Google Antigravity Account");
    }
  };

  const buildRequestPayload = (): UpsertAgentConnectionConfigRequest => ({
    displayName:
      displayName.trim() ||
      (connectionMode === "AgyCli"
        ? "Local Antigravity CLI (agy)"
        : "Google Antigravity Account"),
    providerType: selectedProvider,
    connectionMode,
    credentialSource,
    localCredentialPath:
      connectionMode === "DirectApi" && credentialSource === "CustomLocalFile"
        ? localCredentialPath.trim()
        : null,
    accessToken:
      connectionMode === "DirectApi" &&
      credentialSource === "ManualToken" &&
      accessToken.trim()
        ? accessToken.trim()
        : null,
    refreshToken:
      connectionMode === "DirectApi" &&
      credentialSource === "ManualToken" &&
      refreshToken.trim()
        ? refreshToken.trim()
        : null,
    oauthClientId:
      connectionMode === "DirectApi" ? oauthClientId.trim() || null : null,
    oauthClientSecret:
      connectionMode === "DirectApi" ? oauthClientSecret.trim() || null : null,
    gcpProjectId: gcpProjectId.trim() || "aicode-consumers",
    userAgentHeader: userAgentHeader.trim() || "antigravity/hub/2.24.0",
    cliExecutablePath:
      connectionMode === "AgyCli"
        ? cliExecutablePath.trim() || "agy"
        : cliExecutablePath.trim() || null,
    cliExecutionMode,
    cliWorkingDirectory:
      connectionMode === "AgyCli" ? cliWorkingDirectory.trim() || null : null,
    cliTimeoutSeconds: Math.max(10, Math.min(600, cliTimeoutSeconds || 120)),
    cliSandboxEnabled,
    cliSkipPermissions,
  });

  const extractErrorText = (err: unknown): string => {
    if (err instanceof ApiClientError) {
      return formatPlainErrorMessage(err.detail || err.message);
    }
    if (err instanceof Error) {
      return formatPlainErrorMessage(err.message);
    }
    return "An unexpected error occurred.";
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage(null);

    const payload = buildRequestPayload();

    try {
      if (activeConfig) {
        await updateConfig.mutateAsync({
          id: activeConfig.id,
          payload,
        });
        setFeedbackMessage({
          type: "success",
          text: "AI Agent connection configuration updated.",
        });
      } else {
        await createConfig.mutateAsync(payload);
        setFeedbackMessage({
          type: "success",
          text: "AI Agent connection configuration created.",
        });
      }
    } catch (err) {
      setFeedbackMessage({
        type: "error",
        text: extractErrorText(err),
      });
    }
  };

  const handleTestConnection = async () => {
    setFeedbackMessage(null);
    setLastTestResult(null);

    try {
      const hasUnsavedChanges =
        Boolean(accessToken.trim()) ||
        Boolean(refreshToken.trim()) ||
        !activeConfig ||
        (activeConfig.connectionMode ?? "DirectApi") !== connectionMode ||
        activeConfig.credentialSource !== credentialSource ||
        (activeConfig.localCredentialPath ?? "") !==
          localCredentialPath.trim() ||
        (activeConfig.cliExecutablePath ?? "agy") !==
          (cliExecutablePath.trim() || "agy") ||
        (activeConfig.cliExecutionMode ?? "auto") !== cliExecutionMode ||
        (activeConfig.cliWorkingDirectory ?? "") !==
          cliWorkingDirectory.trim() ||
        (activeConfig.cliTimeoutSeconds ?? 120) !== cliTimeoutSeconds ||
        (activeConfig.cliSandboxEnabled ?? true) !== cliSandboxEnabled ||
        (activeConfig.cliSkipPermissions ?? false) !== cliSkipPermissions;

      let result: AgentConnectionTestResultDto;
      if (activeConfig && !hasUnsavedChanges) {
        result = await testSavedConnection.mutateAsync(activeConfig.id);
      } else {
        result = await testPreviewConnection.mutateAsync(buildRequestPayload());
      }

      setLastTestResult(result);
      const formattedMsg = formatPlainErrorMessage(result.message);
      setFeedbackMessage({
        type: result.isConnected ? "success" : "error",
        text: formattedMsg,
      });
      if (result.isConnected) {
        toast.success("Connection Test Succeeded", {
          description: formattedMsg,
          code: "CONNECTED",
        });
      } else {
        toast.error("Connection Test Failed", {
          description: formattedMsg,
          code: "CONNECTION_FAILED",
        });
      }
    } catch (err) {
      setFeedbackMessage({
        type: "error",
        text: extractErrorText(err),
      });
    }
  };

  const handleDeleteConfig = async () => {
    if (!activeConfig) return;
    setFeedbackMessage(null);
    setLastTestResult(null);

    try {
      await deleteConfig.mutateAsync(activeConfig.id);
      setConnectionMode("DirectApi");
      setDisplayName("Local Google Antigravity Account");
      setCredentialSource("AutoLocalDetect");
      setLocalCredentialPath("");
      setAccessToken("");
      setRefreshToken("");
      setCliExecutablePath("agy");
      setCliExecutionMode("auto");
      setCliWorkingDirectory("");
      setCliTimeoutSeconds(120);
      setCliSandboxEnabled(true);
      setCliSkipPermissions(false);
      setFeedbackMessage({
        type: "success",
        text: "AI Agent connection configuration removed.",
      });
    } catch (err) {
      setFeedbackMessage({
        type: "error",
        text: extractErrorText(err),
      });
    }
  };

  const isTesting =
    testSavedConnection.isPending || testPreviewConnection.isPending;
  const isSaving = createConfig.isPending || updateConfig.isPending;

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-term-border pb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
            AI Agent Account Connection &amp; Quota Setup
          </h1>
          <Badge variant="info">SINGLE_ACTIVE_ACCOUNT</Badge>
          {activeConfig ? (
            <Badge
              variant={
                activeConfig.connectionStatus === "Connected"
                  ? "success"
                  : activeConfig.connectionStatus === "Failed"
                  ? "danger"
                  : "warning"
              }
            >
              STATUS: {activeConfig.connectionStatus.toUpperCase()}
            </Badge>
          ) : (
            <Badge variant="default">NOT_CONFIGURED</Badge>
          )}
        </div>
        <p className="max-w-3xl text-sm text-term-muted">
          Connect your AI coding agent subscription to monitor real-time model
          usage limits on the Overview dashboard. Currently supports{" "}
          <strong className="font-semibold text-phosphor-bright">
            Google Antigravity
          </strong>{" "}
          (1 active AI agent account at a time).
        </p>
      </header>

      {/* AI Agent Provider Selector Grid (5 Providers: Antigravity active, others researching) */}
      <section aria-label="AI Agent account provider" className="space-y-2.5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
          Select AI Agent Account Provider (Max 1 Active)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {providers.map((provider) => {
            const isSelected = selectedProvider === provider.providerType;
            const isSupported = provider.isSupported;

            return (
              <button
                key={provider.providerType}
                type="button"
                disabled={!isSupported}
                aria-pressed={isSupported ? isSelected : undefined}
                onClick={() => {
                  if (isSupported) {
                    setSelectedProvider(provider.providerType);
                  }
                }}
                className={cn(
                  "flex flex-col justify-between rounded-lg border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
                  isSupported && isSelected
                    ? "border-phosphor bg-emerald-500/12 ring-1 ring-emerald-500/40"
                    : isSupported
                    ? "border-term-border bg-term-surface hover:border-term-control"
                    : "cursor-not-allowed border-term-border/70 bg-term-void/80 opacity-60"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                        isSupported
                          ? "border-emerald-500/35 bg-emerald-500/15 text-phosphor-bright"
                          : "border-term-border bg-term-elevated text-term-muted"
                      )}
                    >
                      {isSupported ? (
                        <Cpu className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                    <Badge variant={isSupported ? "success" : "default"}>
                      {provider.statusBadge}
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-mono text-sm font-semibold text-term-bright">
                    {provider.displayName}
                  </h3>
                  <p className="text-xs text-term-muted">{provider.vendor}</p>
                </div>

                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-term-muted">
                  {provider.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Antigravity Connection Configuration Form */}
      {isLoading ? (
        <Card
          aria-busy="true"
          className="h-64 animate-pulse bg-term-surface/60"
        />
      ) : (
        <Card className="border-term-border bg-term-surface">
          <form onSubmit={handleSaveConfig} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-term-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
                  {connectionMode === "AgyCli" ? (
                    <Terminal className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="font-mono text-base font-semibold text-term-bright">
                    Google Antigravity Connection Configuration
                  </h2>
                  <p className="mt-0.5 text-xs text-term-muted">
                    {connectionMode === "AgyCli" ? (
                      <>
                        Runs local{" "}
                        <code className="font-mono text-xs text-phosphor-bright">
                          agy
                        </code>{" "}
                        CLI subprocesses (
                        <code className="font-mono text-xs text-term-text">
                          agy usage --json
                        </code>
                        ,{" "}
                        <code className="font-mono text-xs text-term-text">
                          agy -p --output-format stream-json
                        </code>
                        ) with zero direct HTTP API calls.
                      </>
                    ) : (
                      <>
                        Queries{" "}
                        <code className="break-all font-mono text-xs text-phosphor-bright">
                          cloudcode-pa.googleapis.com/v1internal:fetchAvailableModels
                        </code>{" "}
                        via Google OAuth 2.0 Bearer Token.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {activeConfig && (
                <div className="flex items-center gap-2 font-mono text-xs text-term-muted">
                  <span>CONFIG_ID:</span>
                  <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 text-xs text-term-text">
                    {activeConfig.id.slice(0, 8)}
                  </code>
                </div>
              )}
            </div>

            {/* Antigravity Dual Mode Selector: Direct API (OAuth) vs Agy CLI (Local Binary) */}
            <AntigravityModeSelector
              value={connectionMode}
              onChange={handleConnectionModeChange}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div className={cn(connectionMode === "AgyCli" && "md:col-span-2")}>
                <Label
                  htmlFor="agent-display-name"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Connection Display Name *
                </Label>
                <Input
                  id="agent-display-name"
                  placeholder={
                    connectionMode === "AgyCli"
                      ? "e.g. Local Antigravity CLI (agy)"
                      : "e.g. Personal Antigravity Pro Subscription"
                  }
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>

              {connectionMode === "DirectApi" && (
                <div>
                  <span className="mb-1.5 block font-mono text-xs font-medium text-term-silver">
                    Credential Extraction Mode *
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {(
                      [
                        {
                          id: "AutoLocalDetect",
                          label: "Auto-Detect Local",
                          icon: Database,
                        },
                        {
                          id: "CustomLocalFile",
                          label: "Custom File Path",
                          icon: FileKey,
                        },
                        {
                          id: "ManualToken",
                          label: "Manual OAuth Token",
                          icon: KeyRound,
                        },
                      ] as const
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = credentialSource === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCredentialSource(mode.id)}
                          className={cn(
                            "flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 font-mono text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
                            active
                              ? "border-phosphor bg-emerald-500/15 text-phosphor-bright"
                              : "border-term-control bg-term-void text-term-silver hover:border-phosphor/40 hover:bg-term-elevated hover:text-term-bright"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {connectionMode === "AgyCli" ? (
              <AntigravityCliConfigFields
                cliExecutablePath={cliExecutablePath}
                onCliExecutablePathChange={setCliExecutablePath}
                cliExecutionMode={cliExecutionMode}
                onCliExecutionModeChange={setCliExecutionMode}
                cliWorkingDirectory={cliWorkingDirectory}
                onCliWorkingDirectoryChange={setCliWorkingDirectory}
                cliTimeoutSeconds={cliTimeoutSeconds}
                onCliTimeoutSecondsChange={setCliTimeoutSeconds}
                cliSandboxEnabled={cliSandboxEnabled}
                onCliSandboxEnabledChange={setCliSandboxEnabled}
                cliSkipPermissions={cliSkipPermissions}
                onCliSkipPermissionsChange={setCliSkipPermissions}
              />
            ) : (
              <>
                {/* Credential Mode Specific Controls */}
            {credentialSource === "AutoLocalDetect" && (
              <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs leading-relaxed text-term-text">
                <div className="flex items-center gap-2 font-mono font-semibold text-phosphor-bright">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Safe Read-Only Local Credential Discovery (Recommended)
                  </span>
                </div>
                <p className="mt-1.5 text-term-muted">
                  The .NET backend automatically inspects your local machine
                  using a temporary read-only file copy (preventing{" "}
                  <code className="font-mono text-term-text">SQLITE_BUSY</code>{" "}
                  locks with running IDE sessions) across standard Antigravity
                  locations:
                </p>
                <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-term-text">
                  <li className="break-all rounded-sm border border-term-border bg-term-void px-2.5 py-1.5">
                    %APPDATA%\Antigravity\User\globalStorage\state.vscdb (Key:{" "}
                    <span className="text-phosphor-bright">
                      antigravityUnifiedStateSync.oauthToken
                    </span>
                    )
                  </li>
                  <li className="break-all rounded-sm border border-term-border bg-term-void px-2.5 py-1.5">
                    %USERPROFILE%\.gemini\antigravity-cli\antigravity-oauth-token
                  </li>
                  <li className="break-all rounded-sm border border-term-border bg-term-void px-2.5 py-1.5">
                    ~/.config/opencode/antigravity-accounts.json &amp;
                    ~/.codexbar/antigravity/oauth_creds.json
                  </li>
                </ul>
              </div>
            )}

            {credentialSource === "CustomLocalFile" && (
              <div>
                <Label
                  htmlFor="local-cred-path"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Local Credential File Path (state.vscdb or JSON file) *
                </Label>
                <Input
                  id="local-cred-path"
                  className="font-mono text-xs"
                  placeholder="e.g. %APPDATA%\Antigravity\User\globalStorage\state.vscdb"
                  value={localCredentialPath}
                  onChange={(e) => setLocalCredentialPath(e.target.value)}
                  required
                />
                <p className="mt-1.5 text-xs text-term-muted">
                  Supports environment variables like{" "}
                  <code className="font-mono text-term-text">%APPDATA%</code> or{" "}
                  <code className="font-mono text-term-text">
                    %USERPROFILE%
                  </code>
                  .
                </p>
              </div>
            )}

            {credentialSource === "ManualToken" && (
              <div className="space-y-4 rounded-md border border-term-border bg-term-void p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label
                      htmlFor="oauth-access-token"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      OAuth Access Token (
                      <code className="font-mono text-phosphor-bright">
                        ya29...
                      </code>
                      )
                    </Label>
                    <Input
                      id="oauth-access-token"
                      type="password"
                      className="font-mono text-xs"
                      placeholder={
                        activeConfig?.maskedAccessToken
                          ? `Saved: ${activeConfig.maskedAccessToken} (leave blank to keep)`
                          : "ya29.a0AXooC..."
                      }
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="oauth-refresh-token"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      OAuth Refresh Token (
                      <code className="font-mono text-phosphor-bright">
                        1//...
                      </code>
                      )
                    </Label>
                    <Input
                      id="oauth-refresh-token"
                      type="password"
                      className="font-mono text-xs"
                      placeholder={
                        activeConfig?.maskedRefreshToken
                          ? `Saved: ${activeConfig.maskedRefreshToken} (leave blank to keep)`
                          : "1//0g..."
                      }
                      value={refreshToken}
                      onChange={(e) => setRefreshToken(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label
                      htmlFor="oauth-client-id"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-muted"
                    >
                      OAuth Client ID (Optional - for auto-refreshing token)
                    </Label>
                    <Input
                      id="oauth-client-id"
                      className="font-mono text-xs"
                      placeholder="*.apps.googleusercontent.com"
                      value={oauthClientId}
                      onChange={(e) => setOauthClientId(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="oauth-client-secret"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-muted"
                    >
                      OAuth Client Secret (Optional - for auto-refreshing token)
                    </Label>
                    <Input
                      id="oauth-client-secret"
                      type="password"
                      className="font-mono text-xs"
                      placeholder="GOCSPX-..."
                      value={oauthClientSecret}
                      onChange={(e) => setOauthClientSecret(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Cloud Code Request Parameters */}
            <div className="grid gap-4 border-t border-term-border pt-4 md:grid-cols-2">
              <div>
                <Label
                  htmlFor="gcp-project-id"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Cloud Code Project ID
                </Label>
                <Input
                  id="gcp-project-id"
                  className="font-mono text-xs"
                  placeholder="aicode-consumers"
                  value={gcpProjectId}
                  onChange={(e) => setGcpProjectId(e.target.value)}
                />
                <p className="mt-1.5 text-xs text-term-muted">
                  Default consumer subscription project is{" "}
                  <code className="font-mono text-term-text">
                    aicode-consumers
                  </code>
                  .
                </p>
              </div>
              <div>
                <Label
                  htmlFor="ua-header"
                  className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                >
                  Antigravity User-Agent Header
                </Label>
                <Input
                  id="ua-header"
                  className="font-mono text-xs"
                  placeholder="antigravity/hub/2.24.0"
                  value={userAgentHeader}
                  onChange={(e) => setUserAgentHeader(e.target.value)}
                />
                <p className="mt-1.5 text-xs text-term-muted">
                  Required by{" "}
                  <code className="font-mono text-term-text">
                    cloudcode-pa.googleapis.com
                  </code>{" "}
                  to return all model quota buckets.
                </p>
              </div>
            </div>
              </>
            )}

            {/* Feedback Banner */}
            {feedbackMessage && (
              <div
                role="status"
                aria-live="polite"
                className={cn(
                  "flex items-start gap-2.5 rounded-md border p-3.5 text-xs",
                  feedbackMessage.type === "success"
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                    : "border-red-500/35 bg-red-500/10 text-red-200"
                )}
              >
                {feedbackMessage.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-phosphor-bright" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                )}
                <p className="font-mono font-medium leading-relaxed">
                  {feedbackMessage.text}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-term-border pt-4">
              <div>
                {activeConfig && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDeleteConfig}
                    disabled={deleteConfig.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>
                      {deleteConfig.isPending
                        ? "Removing..."
                        : "Delete Config"}
                    </span>
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="border-teal-400/40 bg-teal-400/10 text-teal-300 hover:border-teal-400/70 hover:bg-teal-400/20 hover:text-teal-200"
                >
                  {isTesting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PlugZap className="h-4 w-4" />
                  )}
                  <span>
                    {isTesting
                      ? connectionMode === "AgyCli"
                        ? "Running agy usage --json..."
                        : "Testing Connection..."
                      : connectionMode === "AgyCli"
                      ? "Test Agy CLI"
                      : "Test Connection"}
                  </span>
                </Button>

                <Button type="submit" disabled={isSaving}>
                  <Save className="h-4 w-4" />
                  <span>
                    {isSaving
                      ? "Saving..."
                      : activeConfig
                      ? "Update Configuration"
                      : "Save Configuration"}
                  </span>
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Live Test Connection Diagnostics & Preview Quota Table */}
      {lastTestResult && (
        <Card className="space-y-4 border-emerald-500/35 bg-term-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-term-border pb-3.5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-phosphor-bright" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-mono text-sm font-semibold text-term-bright">
                    {lastTestResult.connectionModeUsed === "AgyCli"
                      ? "Agy CLI Verified — Quota Retrieved"
                      : "Connection Test Succeeded — Antigravity Quota Retrieved"}
                  </h3>
                  <Badge variant="info" className="font-mono">
                    {lastTestResult.connectionModeUsed === "AgyCli"
                      ? "AGY_CLI"
                      : "DIRECT_API"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-term-muted">
                  {lastTestResult.connectionModeUsed === "AgyCli"
                    ? "Resolved Binary: "
                    : "Credential Source: "}
                  <code className="font-mono text-phosphor-soft">
                    {lastTestResult.resolvedCliPath ||
                      lastTestResult.detectedCredentialLocation ||
                      lastTestResult.credentialSourceUsed}
                  </code>
                  {lastTestResult.cliVersion && (
                    <span className="ml-2 font-mono text-term-silver">
                      v{lastTestResult.cliVersion}
                    </span>
                  )}
                  {typeof lastTestResult.executionDurationMs === "number" && (
                    <span className="ml-2 font-mono tabular-nums text-term-muted">
                      ({lastTestResult.executionDurationMs}ms)
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Badge variant="success" className="tabular-nums">
              {lastTestResult.modelsQuota.length} MODELS AVAILABLE
            </Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lastTestResult.modelsQuota.map((model) => (
              <div
                key={model.modelId}
                className="rounded-md border border-term-border bg-term-void p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs font-semibold text-term-bright">
                    {model.displayName}
                  </span>
                  <Badge
                    variant={
                      model.isExhausted
                        ? "danger"
                        : model.remainingPercentage <= 25
                        ? "warning"
                        : "success"
                    }
                    className="tabular-nums"
                  >
                    {model.remainingPercentage}% LEFT
                  </Badge>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-sm bg-term-border">
                  <div
                    className={cn(
                      "h-full rounded-sm transition-all duration-300",
                      model.isExhausted
                        ? "bg-red-500"
                        : model.remainingPercentage <= 25
                        ? "bg-yellow-400"
                        : "bg-phosphor"
                    )}
                    style={{ width: `${model.remainingPercentage}%` }}
                  />
                </div>
                {model.resetTimeUtc && (
                  <div className="mt-2.5 flex items-center gap-1.5 font-mono text-xs tabular-nums text-term-muted">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      Resets:{" "}
                      {new Date(model.resetTimeUtc).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
      <Card className="bg-term-surface border border-yellow-400/35 p-3">
        <div className="flex items-center gap-2 font-mono text-xs text-yellow-300">
          <Lock className="h-4 w-4 shrink-0" />
          <span>AUTH_MODE: SEAM</span>
        </div>
        <p className="mt-1 text-xs text-term-muted">
          Phase 001 runs without authentication. Auth interceptor seam ready for Phase 002 JWT/OAuth integration.
        </p>
      </Card>
    </div>
  );
}
