/**
 * Shared TypeScript contracts synchronized with .NET Orchestrator OpenAPI v1 specification.
 * Can be regenerated via `npm run api:gen-types` against http://localhost:5080/openapi/v1.json.
 */

export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  errorCode?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

export interface SystemInfoDto {
  service: string;
  version: string;
  architecture: string;
  authMode: string;
  currentUser: string;
  supportedProviders: string[];
  timestampUtc: string;
}

export interface AgentDto {
  id: string;
  name: string;
  role: string;
  description: string;
  modelProvider: string;
  modelId: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  exposeAsTool?: boolean;
  exposedToolUniqueName?: string | null;
  tools: string[];
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface UpsertAgentRequest {
  name: string;
  role: string;
  description: string;
  modelProvider: string;
  modelId: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  isActive?: boolean;
  exposeAsTool?: boolean;
  tools: string[];
}

export type WorkflowNodeType = "Trigger" | "Agent" | "Condition" | "Tool" | "Output";
export type WorkflowStatus = "Draft" | "Published" | "Archived";

export interface WorkflowNodeDto {
  nodeId: string;
  label: string;
  type: WorkflowNodeType;
  agentId?: string | null;
  promptTemplate?: string | null;
  positionX: number;
  positionY: number;
  config?: Record<string, string> | null;
}

export interface WorkflowEdgeDto {
  edgeId: string;
  sourceNodeId: string;
  targetNodeId: string;
  conditionExpression?: string | null;
  label?: string | null;
}

export interface WorkflowSummaryDto {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  version: number;
  nodeCount: number;
  edgeCount: number;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface WorkflowDetailDto {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  version: number;
  nodes: WorkflowNodeDto[];
  edges: WorkflowEdgeDto[];
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreateWorkflowRequest {
  name: string;
  description: string;
  nodes?: WorkflowNodeDto[];
  edges?: WorkflowEdgeDto[];
}

export interface UpdateWorkflowGraphRequest {
  name?: string;
  description?: string;
  status?: WorkflowStatus;
  nodes: WorkflowNodeDto[];
  edges: WorkflowEdgeDto[];
}

export type ExecutionStatus =
  | "Queued"
  | "Running"
  | "Succeeded"
  | "Failed"
  | "Cancelled"
  | "WaitingForApproval";

export interface NodeExecutionStepDto {
  nodeId: string;
  nodeLabel: string;
  status: ExecutionStatus;
  inputSnapshot?: string | null;
  outputSnapshot?: string | null;
  errorMessage?: string | null;
  promptTokens: number;
  completionTokens: number;
  durationMs: number;
  startedAtUtc: string;
  completedAtUtc?: string | null;
  toolName?: string | null;
  toolCategory?: ToolCategory | null;
  toolRiskLevel?: ToolRiskLevel | null;
  originalOutputTokens?: number | null;
  isOutputTruncated?: boolean;
  paginationCursor?: string | null;
  approvedBy?: string | null;
  approvedAtUtc?: string | null;
}

export interface WorkflowRunDto {
  id: string;
  workflowId: string;
  workflowName: string;
  status: ExecutionStatus;
  inputPayload: string;
  finalOutput?: string | null;
  errorMessage?: string | null;
  triggeredBy: string;
  createdAtUtc: string;
  startedAtUtc?: string | null;
  completedAtUtc?: string | null;
  steps: NodeExecutionStepDto[];
}

export interface StartWorkflowRunAcceptedDto {
  runId: string;
  workflowId: string;
  status: ExecutionStatus;
  streamUrl: string;
}

export interface ExecutionStreamEventDto {
  eventType:
    | "run.started"
    | "node.started"
    | "node.delta"
    | "node.completed"
    | "node.approval_required"
    | "node.approved"
    | "run.completed"
    | "run.failed";
  runId: string;
  nodeId?: string | null;
  nodeLabel?: string | null;
  status: ExecutionStatus;
  outputChunk?: string | null;
  durationMs?: number | null;
  timestampUtc: string;
}

// ============================================================================
// Phase 002: AI Agent Account Connection Config & Antigravity Usage Limit DTOs
// ============================================================================

export type AiAgentProviderType =
  | "Antigravity"
  | "Claude"
  | "Cursor"
  | "GitHubCopilot"
  | "Codex";

export type CredentialSourceType =
  | "AutoLocalDetect"
  | "CustomLocalFile"
  | "ManualToken";

export type AntigravityConnectionMode = "DirectApi" | "AgyCli";

export type AgyCliExecutionMode = "plan" | "accept-edits" | "auto";

export type AgentConnectionStatus =
  | "Untested"
  | "Connected"
  | "Failed"
  | "TokenExpired";

export interface AgentProviderMetadataDto {
  providerType: AiAgentProviderType;
  displayName: string;
  vendor: string;
  description: string;
  isSupported: boolean;
  statusBadge: string;
}

export interface AgentConnectionConfigDto {
  id: string;
  displayName: string;
  providerType: AiAgentProviderType;
  connectionMode?: AntigravityConnectionMode;
  credentialSource: CredentialSourceType;
  localCredentialPath?: string | null;
  hasAccessToken: boolean;
  maskedAccessToken?: string | null;
  hasRefreshToken: boolean;
  maskedRefreshToken?: string | null;
  accessTokenExpiryUtc?: string | null;
  oauthClientId?: string | null;
  gcpProjectId: string;
  userAgentHeader: string;
  cliExecutablePath?: string | null;
  cliExecutionMode?: AgyCliExecutionMode | null;
  cliWorkingDirectory?: string | null;
  cliTimeoutSeconds?: number | null;
  cliSandboxEnabled?: boolean;
  cliSkipPermissions?: boolean;
  connectionStatus: AgentConnectionStatus;
  lastTestedAtUtc?: string | null;
  lastErrorMessage?: string | null;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface UpsertAgentConnectionConfigRequest {
  displayName: string;
  providerType: AiAgentProviderType;
  connectionMode?: AntigravityConnectionMode;
  credentialSource: CredentialSourceType;
  localCredentialPath?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  oauthClientId?: string | null;
  oauthClientSecret?: string | null;
  gcpProjectId?: string | null;
  userAgentHeader?: string | null;
  cliExecutablePath?: string | null;
  cliExecutionMode?: AgyCliExecutionMode | null;
  cliWorkingDirectory?: string | null;
  cliTimeoutSeconds?: number | null;
  cliSandboxEnabled?: boolean;
  cliSkipPermissions?: boolean;
}

export interface AgentModelQuotaDto {
  modelId: string;
  displayName: string;
  remainingFraction: number;
  remainingPercentage: number;
  isExhausted: boolean;
  resetTimeUtc?: string | null;
}

export interface AgentSessionTokenSummaryDto {
  conversationId: string;
  sourceBrain: string;
  model: string;
  startedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  userTurnsCount: number;
  llmStepsCount: number;
  inputTokens: number;
  cacheReadTokens: number;
  totalPromptTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitRatePercentage: number;
  currentContextWindowTokens: number;
  peakContextWindowTokens: number;
}

export interface AgentModelTokenBreakdownDto {
  modelId: string;
  sessionsCount: number;
  llmStepsCount: number;
  inputTokens: number;
  cacheReadTokens: number;
  totalPromptTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitRatePercentage: number;
}

export interface AgentAccountTokenUsageDto {
  accountEmail?: string | null;
  scannedBrainPaths: string[];
  calculatedAtUtc: string;
  totalSessionsCount: number;
  totalUserTurnsCount: number;
  totalLlmStepsCount: number;
  totalInputTokens: number;
  totalCacheReadTokens: number;
  totalPromptTokens: number;
  totalOutputTokens: number;
  grandTotalTokens: number;
  cacheHitRatePercentage: number;
  uncachedInputSharePercentage: number;
  avgInputTokensPerStep: number;
  avgCacheReadTokensPerStep: number;
  avgOutputTokensPerStep: number;
  activeSessionContextWindowTokens: number;
  peakContextWindowTokens: number;
  modelBreakdown: AgentModelTokenBreakdownDto[];
  recentSessions: AgentSessionTokenSummaryDto[];
}

export interface AgentConnectionTestResultDto {
  isConnected: boolean;
  providerType: AiAgentProviderType;
  connectionModeUsed?: AntigravityConnectionMode;
  credentialSourceUsed: CredentialSourceType;
  detectedCredentialLocation?: string | null;
  message: string;
  testedAtUtc: string;
  modelsQuota: AgentModelQuotaDto[];
  accountEmail?: string | null;
  cliVersion?: string | null;
  resolvedCliPath?: string | null;
  executionDurationMs?: number | null;
}

export interface AgentUsageSummaryDto {
  configId: string;
  displayName: string;
  providerType: AiAgentProviderType;
  connectionMode?: AntigravityConnectionMode;
  connectionStatus: AgentConnectionStatus;
  credentialLocation?: string | null;
  lastSyncedAtUtc?: string | null;
  totalModelsCount: number;
  availableModelsCount: number;
  exhaustedModelsCount: number;
  averageRemainingPercentage: number;
  models: AgentModelQuotaDto[];
  accountEmail?: string | null;
  tokenUsage?: AgentAccountTokenUsageDto | null;
}

export interface WorkspaceDto {
  id: string;
  name: string;
  folderPath: string;
  description?: string | null;
  folderExists: boolean;
  sessionCount: number;
  lastSessionAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreateWorkspaceRequest {
  folderPath: string;
  name?: string | null;
  description?: string | null;
}

export interface UpdateWorkspaceRequest {
  name: string;
  description?: string | null;
}

export interface WorkspaceSessionDto {
  sessionId: string;
  title: string;
  sourceBrain: string;
  model: string;
  startedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  userTurnsCount: number;
  llmStepsCount: number;
  inputTokens: number;
  cacheReadTokens: number;
  totalPromptTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitRatePercentage: number;
  currentContextWindowTokens: number;
  peakContextWindowTokens: number;
  matchedPaths: string[];
}

export interface WorkspaceSessionsSummaryDto {
  workspaceId: string;
  workspaceName: string;
  folderPath: string;
  folderExists: boolean;
  scannedAtUtc: string;
  totalSessionsCount: number;
  totalTokens: number;
  sessions: WorkspaceSessionDto[];
}

export interface LocalDirectoryEntryDto {
  name: string;
  fullPath: string;
  hasSubdirectories: boolean;
}

export interface LocalDirectoryBrowseResultDto {
  currentPath: string;
  parentPath?: string | null;
  folderName: string;
  directories: LocalDirectoryEntryDto[];
}

// ============================================================================
// P1: MCP Client, Tool Registry (Data/Action/AgentAsTool), Risk Levels & <25k Pagination DTOs
// ============================================================================

export type McpTransportType = "Stdio" | "Sse" | "StreamableHttp";
export type McpConnectionStatus = "Untested" | "Connected" | "Failed";

export type ToolCategory = "Data" | "Action" | "AgentAsTool";
export type ToolRiskLevel = "Low" | "Medium" | "High";
export type ToolSourceType = "BuiltIn" | "McpServer" | "AgentAsTool";

export interface McpServerDto {
  id: string;
  name: string;
  description: string;
  transportType: McpTransportType;
  isEnabled: boolean;
  command?: string | null;
  arguments?: string | null;
  environmentVariables: Record<string, string>;
  endpointUrl?: string | null;
  headers: Record<string, string>;
  connectionStatus: McpConnectionStatus;
  lastTestedAtUtc?: string | null;
  lastSyncedAtUtc?: string | null;
  lastErrorMessage?: string | null;
  syncedToolsCount: number;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface UpsertMcpServerRequest {
  name: string;
  description?: string;
  transportType: McpTransportType;
  isEnabled?: boolean;
  command?: string | null;
  arguments?: string | null;
  environmentVariables?: Record<string, string> | null;
  endpointUrl?: string | null;
  headers?: Record<string, string> | null;
}

export interface McpConnectionTestResultDto {
  succeeded: boolean;
  serverName: string;
  transportType: McpTransportType;
  protocolVersion: string;
  serverImplementationName?: string | null;
  serverImplementationVersion?: string | null;
  message: string;
  latencyMs: number;
  testedAtUtc: string;
}

export interface RegisteredToolDto {
  id: string;
  uniqueName: string;
  displayName: string;
  description: string;
  sourceType: ToolSourceType;
  category: ToolCategory;
  riskLevel: ToolRiskLevel;
  requiresApproval: boolean;
  maxOutputTokens: number;
  inputJsonSchema: string;
  isEnabled: boolean;
  mcpServerId?: string | null;
  mcpServerName?: string | null;
  remoteToolName?: string | null;
  targetAgentId?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface McpToolSyncResultDto {
  mcpServerId: string;
  mcpServerName: string;
  discoveredCount: number;
  createdCount: number;
  updatedCount: number;
  syncedAtUtc: string;
  tools: RegisteredToolDto[];
}

export interface RegisterCustomToolRequest {
  uniqueName: string;
  displayName: string;
  description?: string;
  category: ToolCategory;
  riskLevel: ToolRiskLevel;
  requiresApproval?: boolean | null;
  maxOutputTokens: number;
  inputJsonSchema?: string | null;
  isEnabled?: boolean;
}

export interface UpdateToolGovernanceRequest {
  displayName?: string | null;
  description?: string | null;
  category: ToolCategory;
  riskLevel: ToolRiskLevel;
  requiresApproval?: boolean | null;
  maxOutputTokens: number;
  isEnabled: boolean;
}

export interface ToolInvocationOutcomeDto {
  succeeded: boolean;
  uniqueToolName: string;
  category: ToolCategory;
  riskLevel: ToolRiskLevel;
  outputText: string;
  originalTokens: number;
  returnedTokens: number;
  maxOutputTokensLimit: number;
  isTruncated: boolean;
  currentPage: number;
  totalPages: number;
  nextCursor?: string | null;
  durationMs: number;
  errorMessage?: string | null;
}

export interface ToolOutputPageResultDto {
  cursor: string;
  uniqueToolName: string;
  currentPage: number;
  totalPages: number;
  originalTokens: number;
  pageTokens: number;
  content: string;
  nextCursor?: string | null;
}

export interface ResolveStepApprovalRequest {
  approved: boolean;
  comment?: string | null;
}

