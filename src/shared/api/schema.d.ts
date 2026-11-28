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

export type ExecutionStatus = "Queued" | "Running" | "Succeeded" | "Failed" | "Cancelled";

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
