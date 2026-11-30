"use client";

import { useState } from "react";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Layers,
  Loader2,
  Play,
  PlugZap,
  Plus,
  RefreshCw,
  Search,
  Server,
  Settings2,
  ShieldAlert,
  Trash2,
  Wrench,
  Zap,
} from "lucide-react";
import {
  useCreateMcpServerMutation,
  useDeleteMcpServerMutation,
  useDeleteRegisteredToolMutation,
  useInvokeToolPreviewMutation,
  useMcpServersListQuery,
  useReadToolOutputPageMutation,
  useRegisterCustomToolMutation,
  useRegisteredToolsListQuery,
  useSyncMcpServerToolsMutation,
  useTestMcpServerConnectionMutation,
  useUpdateToolGovernanceMutation,
} from "../api/tool-queries";
import { ApiClientError } from "@/shared/api/client";
import type {
  McpTransportType,
  RegisteredToolDto,
  ToolCategory,
  ToolInvocationOutcomeDto,
  ToolRiskLevel,
  ToolSourceType,
} from "@/shared/api/schema";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input, Textarea } from "@/shared/ui/input";
import { cn, formatDateTime } from "@/shared/lib/utils";
import { NativeSelect } from "@/shared/ui/native-select";
import { Label } from "@/shared/ui/label";
import { Checkbox } from "@/shared/ui/checkbox";

export function McpAndToolsView() {
  const [activeTab, setActiveTab] = useState<"registry" | "mcp-servers">(
    "registry"
  );

  // Filter States for Tool Registry
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | "All">(
    "All"
  );
  const [riskFilter, setRiskFilter] = useState<ToolRiskLevel | "All">("All");
  const [sourceFilter, setSourceFilter] = useState<ToolSourceType | "All">(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tools = [], isLoading: toolsLoading } =
    useRegisteredToolsListQuery({
      category: categoryFilter,
      riskLevel: riskFilter,
      sourceType: sourceFilter,
      search: searchQuery,
    });

  const { data: mcpServers = [], isLoading: serversLoading } =
    useMcpServersListQuery();

  const registerCustomTool = useRegisterCustomToolMutation();
  const updateGovernance = useUpdateToolGovernanceMutation();
  const deleteTool = useDeleteRegisteredToolMutation();
  const invokeToolPreview = useInvokeToolPreviewMutation();
  const readPagedOutput = useReadToolOutputPageMutation();

  const createMcpServer = useCreateMcpServerMutation();
  const deleteMcpServer = useDeleteMcpServerMutation();
  const testMcpConnection = useTestMcpServerConnectionMutation();
  const syncMcpTools = useSyncMcpServerToolsMutation();

  // Custom Tool Registration Form State
  const [showCreateTool, setShowCreateTool] = useState(false);
  const [newToolUniqueName, setNewToolUniqueName] = useState("");
  const [newToolDisplayName, setNewToolDisplayName] = useState("");
  const [newToolDesc, setNewToolDesc] = useState("");
  const [newToolCategory, setNewToolCategory] = useState<ToolCategory>("Data");
  const [newToolRisk, setNewToolRisk] = useState<ToolRiskLevel>("Low");
  const [newToolMaxTokens, setNewToolMaxTokens] = useState(25000);
  const [newToolSchema, setNewToolSchema] = useState(
    '{"type":"object","properties":{"query":{"type":"string"}},"required":["query"]}'
  );

  // Tool Governance Edit Drawer/Modal State
  const [editingTool, setEditingTool] = useState<RegisteredToolDto | null>(
    null
  );
  const [editCategory, setEditCategory] = useState<ToolCategory>("Data");
  const [editRisk, setEditRisk] = useState<ToolRiskLevel>("Low");
  const [editRequiresApproval, setEditRequiresApproval] = useState(false);
  const [editMaxTokens, setEditMaxTokens] = useState(25000);
  const [editEnabled, setEditEnabled] = useState(true);

  // Tool Invocation & <25k Token Pagination Simulator State
  const [testingTool, setTestingTool] = useState<RegisteredToolDto | null>(
    null
  );
  const [testArgsJson, setTestArgsJson] = useState(
    '{"query": "Anthropic MCP Layer 2 Architecture"}'
  );
  const [invocationOutcome, setInvocationOutcome] =
    useState<ToolInvocationOutcomeDto | null>(null);

  // MCP Server Form State
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [serverName, setServerName] = useState("");
  const [serverDesc, setServerDesc] = useState("");
  const [transportType, setTransportType] = useState<McpTransportType>("Stdio");
  const [stdioCommand, setStdioCommand] = useState("npx");
  const [stdioArgs, setStdioArgs] = useState(
    "-y @modelcontextprotocol/server-filesystem ."
  );
  const [endpointUrl, setEndpointUrl] = useState(
    "http://localhost:5080/api/v1/mcp-loopback"
  );
  const [authHeader, setAuthHeader] = useState("");
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);

  const openEditGovernance = (tool: RegisteredToolDto) => {
    setEditingTool(tool);
    setEditCategory(tool.category);
    setEditRisk(tool.riskLevel);
    setEditRequiresApproval(tool.requiresApproval);
    setEditMaxTokens(tool.maxOutputTokens);
    setEditEnabled(tool.isEnabled);
  };

  const handleSaveGovernance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTool) return;

    try {
      await updateGovernance.mutateAsync({
        id: editingTool.id,
        payload: {
          displayName: editingTool.displayName,
          description: editingTool.description,
          category: editCategory,
          riskLevel: editRisk,
          requiresApproval: editRequiresApproval,
          maxOutputTokens: Math.min(25000, Math.max(256, editMaxTokens)),
          isEnabled: editEnabled,
        },
      });
      setEditingTool(null);
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  const resetToolForm = () => {
    setNewToolUniqueName("");
    setNewToolDisplayName("");
    setNewToolDesc("");
    setNewToolCategory("Data");
    setNewToolRisk("Low");
    setNewToolMaxTokens(25000);
    setNewToolSchema(
      '{"type":"object","properties":{"query":{"type":"string"}},"required":["query"]}'
    );
    registerCustomTool.reset();
  };

  const handleCloseToolModal = () => {
    resetToolForm();
    setShowCreateTool(false);
  };

  const handleRegisterCustomTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolUniqueName.trim() || !newToolDisplayName.trim()) return;

    try {
      const created = await registerCustomTool.mutateAsync({
        uniqueName: newToolUniqueName.trim(),
        displayName: newToolDisplayName.trim(),
        description: newToolDesc.trim(),
        category: newToolCategory,
        riskLevel: newToolRisk,
        requiresApproval: newToolRisk === "High",
        maxOutputTokens: Math.min(25000, Math.max(256, newToolMaxTokens)),
        inputJsonSchema: newToolSchema,
        isEnabled: true,
      });

      resetToolForm();
      setShowCreateTool(false);
      setActiveTab("registry");
      setServerFeedback(
        `Registered tool "${created.displayName}" (${created.uniqueName}) in the Tool Registry.`
      );
    } catch {
      // Error surfaced via registerCustomTool.error
    }
  };

  const openTestTool = (tool: RegisteredToolDto) => {
    setTestingTool(tool);
    setInvocationOutcome(null);
    if (tool.uniqueName.includes("doc_retriever")) {
      setTestArgsJson(
        '{"topic": "MCP Tool Output Pagination Benchmark", "simulateLargeDataset": true}'
      );
    } else if (tool.uniqueName.includes("read_file")) {
      setTestArgsJson('{"path": "README.md", "repeatLines": 450}');
    } else {
      setTestArgsJson('{"query": "Verify Layer 2 MCP Tool execution"}');
    }
  };

  const handleInvokePreview = async (simulateLarge: boolean = false) => {
    if (!testingTool) return;
    let payload = testArgsJson;
    if (simulateLarge) {
      payload = JSON.stringify(
        {
          topic: "Stress test > 25,000 token output truncation & pagination",
          simulateLargeDataset: true,
          repeatLines: 650,
          verboseDump: true,
        },
        null,
        2
      );
      setTestArgsJson(payload);
    }

    try {
      const result = await invokeToolPreview.mutateAsync({
        uniqueName: testingTool.uniqueName,
        argumentsJson: payload,
      });
      setInvocationOutcome(result);
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  const handleFetchPage = async (cursor: string, targetPage: number) => {
    try {
      const pageData = await readPagedOutput.mutateAsync({
        cursor,
        page: targetPage,
      });
      if (invocationOutcome) {
        setInvocationOutcome({
          ...invocationOutcome,
          outputText: pageData.content,
          returnedTokens: pageData.pageTokens,
          currentPage: pageData.currentPage,
          totalPages: pageData.totalPages,
          nextCursor: pageData.nextCursor ?? cursor,
        });
      }
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  const resetServerForm = () => {
    setServerName("");
    setServerDesc("");
    setTransportType("Stdio");
    setStdioCommand("npx");
    setStdioArgs("-y @modelcontextprotocol/server-filesystem .");
    setEndpointUrl("http://localhost:5080/api/v1/mcp-loopback");
    setAuthHeader("");
    createMcpServer.reset();
  };

  const handleCloseServerModal = () => {
    resetServerForm();
    setShowCreateServer(false);
  };

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName.trim()) return;

    const headers: Record<string, string> = {};
    if (authHeader.trim()) {
      headers["Authorization"] = authHeader.trim();
    }

    try {
      const created = await createMcpServer.mutateAsync({
        name: serverName.trim(),
        description: serverDesc.trim(),
        transportType,
        isEnabled: true,
        command: transportType === "Stdio" ? stdioCommand.trim() : null,
        arguments: transportType === "Stdio" ? stdioArgs.trim() : null,
        endpointUrl: transportType !== "Stdio" ? endpointUrl.trim() : null,
        headers: transportType !== "Stdio" ? headers : null,
      });

      resetServerForm();
      setShowCreateServer(false);
      setActiveTab("mcp-servers");
      setServerFeedback(
        `Connected MCP server "${created.name}" (${created.transportType}) and refreshed server list.`
      );
    } catch {
      // Error surfaced via createMcpServer.error
    }
  };

  const handleTestServer = async (id: string) => {
    setServerFeedback(null);
    try {
      const res = await testMcpConnection.mutateAsync(id);
      setServerFeedback(
        `[${res.serverName}] ${res.message} (${res.latencyMs}ms)`
      );
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  const handleSyncServer = async (id: string) => {
    setServerFeedback(null);
    try {
      const res = await syncMcpTools.mutateAsync(id);
      setServerFeedback(
        `[${res.mcpServerName}] Synced ${res.discoveredCount} tools (${res.createdCount} new, ${res.updatedCount} updated) with auto Data/Action & Risk classification.`
      );
    } catch {
      // Error toast is automatically dispatched by global MutationCache
    }
  };

  const dataToolsCount = tools.filter((t) => t.category === "Data").length;
  const actionToolsCount = tools.filter((t) => t.category === "Action").length;
  const agentToolsCount = tools.filter(
    (t) => t.category === "AgentAsTool"
  ).length;
  const highRiskCount = tools.filter((t) => t.riskLevel === "High").length;

  const toolErrorMessage =
    registerCustomTool.error instanceof ApiClientError
      ? registerCustomTool.error.detail || registerCustomTool.error.message
      : registerCustomTool.error instanceof Error
      ? registerCustomTool.error.message
      : null;

  const serverErrorMessage =
    createMcpServer.error instanceof ApiClientError
      ? createMcpServer.error.detail || createMcpServer.error.message
      : createMcpServer.error instanceof Error
      ? createMcpServer.error.message
      : null;

  return (
    <div className="space-y-6">
      {/* Header & Architecture Layer 2 Overview */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
              MCP Client &amp; Tool Registry
            </h1>
            <Badge variant="info">LAYER 2 &amp; 6 • ANTHROPIC AGENT GUIDE</Badge>
            <Badge variant="success">OUTPUT GUARD &lt; 25,000 TOKENS</Badge>
          </div>
          <p className="mt-1.5 max-w-3xl text-sm text-term-muted">
            Connect Stdio and SSE/HTTP Model Context Protocol servers, classify{" "}
            <span className="font-mono text-term-silver">
              Data / Action / Agent-as-a-Tool
            </span>{" "}
            capabilities, enforce{" "}
            <span className="font-mono text-term-silver">
              Low / Medium / High
            </span>{" "}
            HITL risk safeguards, and protect context windows with deterministic{" "}
            <span className="font-mono text-phosphor-bright">
              &lt; 25,000 token pagination
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              registerCustomTool.reset();
              createMcpServer.reset();
              setShowCreateServer(true);
            }}
          >
            <Server className="h-4 w-4" />
            <span>Connect MCP Server</span>
          </Button>
          <Button
            onClick={() => {
              registerCustomTool.reset();
              createMcpServer.reset();
              setShowCreateTool(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Register Tool</span>
          </Button>
        </div>
      </header>

      {/* Summary KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-term-muted">
              DATA TOOLS (READ-ONLY)
            </span>
            <Database className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-term-bright">
            {dataToolsCount}
          </p>
          <p className="mt-0.5 text-xs text-term-muted">
            Retrieval, search &amp; validation
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-term-muted">
              ACTION TOOLS (SIDE-EFFECT)
            </span>
            <Zap className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-term-bright">
            {actionToolsCount}
          </p>
          <p className="mt-0.5 text-xs text-term-muted">
            Mutations, writes &amp; deployments
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-term-muted">
              AGENT-AS-A-TOOL
            </span>
            <Bot className="h-4 w-4 text-phosphor-bright" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-term-bright">
            {agentToolsCount}
          </p>
          <p className="mt-0.5 text-xs text-term-muted">
            Sub-agent specialist delegations
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-term-muted">
              HIGH RISK • HITL GATED
            </span>
            <ShieldAlert className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-red-400">
            {highRiskCount}
          </p>
          <p className="mt-0.5 text-xs text-term-muted">
            Pauses run for WaitingForApproval
          </p>
        </Card>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="MCP and Tool Registry tabs"
        className="flex flex-wrap items-center gap-2 border-b border-term-border pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "registry"}
          onClick={() => setActiveTab("registry")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-sm font-medium transition-colors",
            activeTab === "registry"
              ? "border-emerald-500/40 bg-emerald-500/12 text-phosphor-bright"
              : "border-transparent text-term-muted hover:border-term-border hover:bg-term-surface hover:text-term-text"
          )}
        >
          <Wrench className="h-4 w-4" />
          <span>Tool Registry &amp; Safeguards ({tools.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mcp-servers"}
          onClick={() => setActiveTab("mcp-servers")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-sm font-medium transition-colors",
            activeTab === "mcp-servers"
              ? "border-emerald-500/40 bg-emerald-500/12 text-phosphor-bright"
              : "border-transparent text-term-muted hover:border-term-border hover:bg-term-surface hover:text-term-text"
          )}
        >
          <PlugZap className="h-4 w-4" />
          <span>MCP Servers • Stdio &amp; SSE/HTTP ({mcpServers.length})</span>
        </button>
      </div>

      {serverFeedback && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-phosphor-bright">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{serverFeedback}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setServerFeedback(null)}
            className="h-6 px-2 text-xs text-term-muted hover:text-term-bright"
          >
            Dismiss
          </Button>
        </div>
      )}

      {activeTab === "registry" ? (
        <div className="space-y-5">
          {/* Filter Bar */}
          <Card className="flex flex-wrap items-center justify-between gap-3 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-64">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-term-muted" />
                <Input
                  placeholder="Search tool name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 font-mono text-xs"
                />
              </div>

              <NativeSelect
                aria-label="Filter by Tool Category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as ToolCategory | "All")
                }
                className="rounded-md border border-term-control bg-term-void px-2.5 py-1.5 font-mono text-xs text-term-text"
              >
                <option value="All">Category: All</option>
                <option value="Data">Category: Data (Read-Only)</option>
                <option value="Action">Category: Action (Side-Effect)</option>
                <option value="AgentAsTool">Category: Agent-as-a-Tool</option>
              </NativeSelect>

              <NativeSelect
                aria-label="Filter by Risk Level"
                value={riskFilter}
                onChange={(e) =>
                  setRiskFilter(e.target.value as ToolRiskLevel | "All")
                }
                className="rounded-md border border-term-control bg-term-void px-2.5 py-1.5 font-mono text-xs text-term-text"
              >
                <option value="All">Risk: All Levels</option>
                <option value="Low">Risk: Low</option>
                <option value="Medium">Risk: Medium</option>
                <option value="High">Risk: High (HITL Approval)</option>
              </NativeSelect>

              <NativeSelect
                aria-label="Filter by Tool Source"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as ToolSourceType | "All")
                }
                className="rounded-md border border-term-control bg-term-void px-2.5 py-1.5 font-mono text-xs text-term-text"
              >
                <option value="All">Source: All</option>
                <option value="BuiltIn">Source: Built-In</option>
                <option value="McpServer">Source: MCP Server</option>
                <option value="AgentAsTool">Source: Agent-as-a-Tool</option>
              </NativeSelect>
            </div>
          </Card>

          {/* Tool Registry Grid + Interactive Governance / Pagination Simulator Split */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div
              className={cn(
                "space-y-3",
                editingTool || testingTool ? "lg:col-span-7" : "lg:col-span-12"
              )}
            >
              {toolsLoading ? (
                <Card className="h-48 animate-pulse bg-term-surface/50" />
              ) : tools.length === 0 ? (
                <Card className="py-12 text-center font-mono text-xs text-term-muted">
                  No tools match the current filters. Sync an MCP server or
                  register a new tool.
                </Card>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {tools.map((tool) => (
                    <Card
                      key={tool.id}
                      className={cn(
                        "flex flex-col justify-between transition-colors",
                        !tool.isEnabled && "opacity-60",
                        (editingTool?.id === tool.id ||
                          testingTool?.id === tool.id) &&
                          "border-phosphor ring-1 ring-emerald-500/30"
                      )}
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-mono text-xs font-bold text-phosphor-bright">
                              {tool.uniqueName}
                            </p>
                            <h3 className="truncate font-mono text-sm font-semibold text-term-bright">
                              {tool.displayName}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {/* Category Badge: Data vs Action vs AgentAsTool */}
                            <Badge
                              variant={
                                tool.category === "Data"
                                  ? "info"
                                  : tool.category === "Action"
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {tool.category === "Data"
                                ? "DATA"
                                : tool.category === "Action"
                                ? "ACTION"
                                : "AGENT_TOOL"}
                            </Badge>

                            {/* Risk Level Badge: Low / Medium / High */}
                            <Badge
                              variant={
                                tool.riskLevel === "Low"
                                  ? "success"
                                  : tool.riskLevel === "Medium"
                                  ? "warning"
                                  : "danger"
                              }
                            >
                              RISK: {tool.riskLevel.toUpperCase()}
                            </Badge>
                          </div>
                        </div>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-term-silver">
                          {tool.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-term-muted">
                          <span className="rounded border border-term-border bg-term-void px-2 py-0.5">
                            SOURCE: {tool.sourceType.toUpperCase()}
                            {tool.mcpServerName
                              ? ` (${tool.mcpServerName})`
                              : ""}
                          </span>
                          <span className="rounded border border-emerald-500/30 bg-emerald-950/20 px-2 py-0.5 text-phosphor-soft">
                            MAX_OUT: {tool.maxOutputTokens.toLocaleString()} tok
                          </span>
                          {tool.requiresApproval && (
                            <span className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-red-300">
                              <ShieldAlert className="h-3 w-3" />
                              HITL APPROVAL
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-term-border pt-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setEditingTool(null);
                              openTestTool(tool);
                            }}
                          >
                            <Play className="h-3 w-3 text-phosphor-bright" />
                            <span>Test &amp; Paginate</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setTestingTool(null);
                              openEditGovernance(tool);
                            }}
                          >
                            <Settings2 className="h-3 w-3" />
                            <span>Governance</span>
                          </Button>
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteTool.mutate(tool.id)}
                          aria-label={`Delete ${tool.uniqueName}`}
                          className="text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Right Inspector Column: Governance Editor OR Tool Execution & <25k Pagination Simulator */}
            {(editingTool || testingTool) && (
              <div className="lg:col-span-5">
                {editingTool && (
                  <Card className="sticky top-6 border-emerald-500/40 bg-term-surface">
                    <form onSubmit={handleSaveGovernance} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-term-border pb-3">
                        <div>
                          <p className="font-mono text-xs uppercase text-term-muted">
                            TOOL GOVERNANCE &amp; SAFEGUARDS
                          </p>
                          <h3 className="font-mono text-sm font-bold text-term-bright">
                            {editingTool.uniqueName}
                          </h3>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingTool(null)}
                        >
                          Close
                        </Button>
                      </div>

                      <div>
                        <Label
                          htmlFor="gov-category"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Classification (Data vs Action vs Agent-as-a-Tool)
                        </Label>
                        <NativeSelect
                          id="gov-category"
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value as ToolCategory)
                          }
                          className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text"
                        >
                          <option value="Data">
                            Data Tool (Read-Only Retrieval)
                          </option>
                          <option value="Action">
                            Action Tool (Side-Effect / Write)
                          </option>
                          <option value="AgentAsTool">
                            Agent-as-a-Tool (Specialist Delegation)
                          </option>
                        </NativeSelect>
                      </div>

                      <div>
                        <Label
                          htmlFor="gov-risk"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Risk Level Safeguard (Low / Medium / High)
                        </Label>
                        <NativeSelect
                          id="gov-risk"
                          value={editRisk}
                          onChange={(e) => {
                            const nextRisk = e.target.value as ToolRiskLevel;
                            setEditRisk(nextRisk);
                            if (nextRisk === "High") {
                              setEditRequiresApproval(true);
                            }
                          }}
                          className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text"
                        >
                          <option value="Low">Low Risk</option>
                          <option value="Medium">Medium Risk</option>
                          <option value="High">
                            High Risk (Pauses DAG for HITL Approval)
                          </option>
                        </NativeSelect>
                      </div>

                      <div>
                        <Label
                          htmlFor="gov-max-tokens"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Max Output Tokens Budget (Hard Limit &le; 25,000)
                        </Label>
                        <Input
                          id="gov-max-tokens"
                          type="number"
                          min={256}
                          max={25000}
                          value={editMaxTokens}
                          onChange={(e) =>
                            setEditMaxTokens(Number(e.target.value))
                          }
                        />
                        <p className="mt-1 font-mono text-xs text-term-muted">
                          Outputs exceeding this threshold are automatically
                          truncated and stored in the pagination cursor cache.
                        </p>
                      </div>

                      <div className="space-y-2 rounded-md border border-term-border bg-term-void p-3 font-mono text-xs">
                        <Label className="flex items-center gap-2 text-term-text">
                          <Checkbox checked={editRequiresApproval} onCheckedChange={(value) => setEditRequiresApproval(value === true)} />
                          <span>
                            Require HITL Operator Approval (WaitingForApproval)
                          </span>
                        </Label>

                        <Label className="flex items-center gap-2 text-term-text">
                          <Checkbox checked={editEnabled} onCheckedChange={(value) => setEditEnabled(value === true)} />
                          <span>Tool Enabled in Registry</span>
                        </Label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <Button
                          type="submit"
                          disabled={updateGovernance.isPending}
                        >
                          {updateGovernance.isPending
                            ? "Saving..."
                            : "Save Governance Policy"}
                        </Button>
                      </div>
                    </form>
                  </Card>
                )}

                {testingTool && (
                  <Card className="sticky top-6 space-y-4 border-emerald-500/40 bg-term-surface">
                    <div className="flex items-center justify-between border-b border-term-border pb-3">
                      <div>
                        <p className="font-mono text-xs uppercase text-phosphor-bright">
                          LIVE TOOL RUNNER &amp; &lt;25K TOKEN PAGINATION
                        </p>
                        <h3 className="font-mono text-sm font-bold text-term-bright">
                          {testingTool.uniqueName}
                        </h3>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setTestingTool(null)}
                      >
                        Close
                      </Button>
                    </div>

                    <div>
                      <Label
                        htmlFor="test-tool-args"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Arguments Payload (JSON)
                      </Label>
                      <Textarea
                        id="test-tool-args"
                        rows={3}
                        className="font-mono text-xs"
                        value={testArgsJson}
                        onChange={(e) => setTestArgsJson(e.target.value)}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleInvokePreview(false)}
                        disabled={invokeToolPreview.isPending}
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>
                          {invokeToolPreview.isPending
                            ? "Executing..."
                            : "Invoke Tool"}
                        </span>
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleInvokePreview(true)}
                        disabled={invokeToolPreview.isPending}
                      >
                        <Layers className="h-3.5 w-3.5 text-amber-400" />
                        <span>Simulate &gt;35k Token Output (Test Guard)</span>
                      </Button>
                    </div>

                    {invocationOutcome && (
                      <div className="space-y-3 border-t border-term-border pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant={
                                invocationOutcome.isTruncated
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {invocationOutcome.isTruncated
                                ? `TRUNCATED & PAGINATED (PAGE ${invocationOutcome.currentPage}/${invocationOutcome.totalPages})`
                                : "WITHIN BUDGET"}
                            </Badge>
                          </div>
                          <span className="tabular-nums text-term-muted">
                            {invocationOutcome.durationMs}ms
                          </span>
                        </div>

                        {/* Token Budget Meter */}
                        <div className="rounded-md border border-term-border bg-term-void p-2.5 font-mono text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-term-muted">
                              Raw Output:{" "}
                              <strong className="text-term-bright">
                                {invocationOutcome.originalTokens.toLocaleString()}{" "}
                                tok
                              </strong>
                            </span>
                            <span className="text-phosphor-bright">
                              Returned:{" "}
                              <strong>
                                {invocationOutcome.returnedTokens.toLocaleString()}
                              </strong>{" "}
                              /{" "}
                              {invocationOutcome.maxOutputTokensLimit.toLocaleString()}{" "}
                              tok
                            </span>
                          </div>
                        </div>

                        {/* Pagination Controls when output was truncated (> 25k tokens) */}
                        {invocationOutcome.totalPages > 1 &&
                          invocationOutcome.nextCursor && (
                            <div className="flex items-center justify-between rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-2 font-mono text-xs">
                              <span className="text-amber-300">
                                Cursor: {invocationOutcome.nextCursor}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={
                                    invocationOutcome.currentPage <= 1 ||
                                    readPagedOutput.isPending
                                  }
                                  onClick={() =>
                                    handleFetchPage(
                                      invocationOutcome.nextCursor!,
                                      invocationOutcome.currentPage - 1
                                    )
                                  }
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                  <span>Prev</span>
                                </Button>
                                <span className="px-1.5 tabular-nums text-term-bright">
                                  {invocationOutcome.currentPage} /{" "}
                                  {invocationOutcome.totalPages}
                                </span>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={
                                    invocationOutcome.currentPage >=
                                      invocationOutcome.totalPages ||
                                    readPagedOutput.isPending
                                  }
                                  onClick={() =>
                                    handleFetchPage(
                                      invocationOutcome.nextCursor!,
                                      invocationOutcome.currentPage + 1
                                    )
                                  }
                                >
                                  <span>Next Page</span>
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          )}

                        <pre className="max-h-72 overflow-auto rounded-md border border-term-border bg-term-void p-3 font-mono text-xs leading-relaxed text-term-text">
                          {invocationOutcome.outputText}
                        </pre>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: MCP Servers (Stdio & SSE / StreamableHttp) */
        <div className="space-y-5">
          {serversLoading ? (
            <Card className="h-44 animate-pulse bg-term-surface/50" />
          ) : mcpServers.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-term-control bg-term-elevated text-term-muted">
                <Server className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-mono text-base font-semibold text-term-bright">
                No MCP Servers Connected
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-term-muted">
                Connect a local Stdio or remote SSE/HTTP Model Context Protocol
                server to discover and sync its tool capabilities into the
                registry.
              </p>
              <Button
                className="mt-4"
                size="sm"
                onClick={() => {
                  createMcpServer.reset();
                  setShowCreateServer(true);
                }}
              >
                <Server className="h-3.5 w-3.5" />
                <span>Connect MCP Server</span>
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {mcpServers.map((server) => (
                <Card
                  key={server.id}
                  className="flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-mono text-base font-semibold text-term-bright">
                            {server.name}
                          </h3>
                          <Badge variant="info">{server.transportType}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-term-silver">
                          {server.description}
                        </p>
                      </div>

                      <Badge
                        variant={
                          server.connectionStatus === "Connected"
                            ? "success"
                            : server.connectionStatus === "Failed"
                            ? "danger"
                            : "default"
                        }
                      >
                        {server.connectionStatus.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="mt-3 rounded-md border border-term-border bg-term-void p-2.5 font-mono text-xs text-term-silver">
                      {server.transportType === "Stdio" ? (
                        <span>
                          $ {server.command} {server.arguments}
                        </span>
                      ) : (
                        <span>POST {server.endpointUrl}</span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs text-term-muted">
                      <span>
                        Synced Tools:{" "}
                        <strong className="text-phosphor-bright">
                          {server.syncedToolsCount}
                        </strong>
                      </span>
                      {server.lastSyncedAtUtc && (
                        <span>
                          Last Synced: {formatDateTime(server.lastSyncedAtUtc)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-term-border pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTestServer(server.id)}
                        disabled={testMcpConnection.isPending}
                      >
                        <PlugZap className="h-3.5 w-3.5" />
                        <span>Test Handshake</span>
                      </Button>

                      <Button
                        size="sm"
                        onClick={() => handleSyncServer(server.id)}
                        disabled={syncMcpTools.isPending}
                      >
                        <RefreshCw
                          className={cn(
                            "h-3.5 w-3.5",
                            syncMcpTools.isPending && "animate-spin"
                          )}
                        />
                        <span>Sync Tools (tools/list)</span>
                      </Button>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMcpServer.mutate(server.id)}
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dialog: Connect MCP Server */}
      <Dialog
        open={showCreateServer}
        onOpenChange={(next) => !next && handleCloseServerModal()}
      >
        <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="flex-row items-center gap-2.5 border-b border-border px-5 py-4 pr-12">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm">
                Connect Model Context Protocol (MCP) Server
              </DialogTitle>
              <DialogDescription className="text-xs text-term-muted">
                Configure a local Stdio subprocess or remote SSE/HTTP JSON-RPC
                2.0 endpoint to discover and sync tools.
              </DialogDescription>
            </div>
          </DialogHeader>

          <form
            onSubmit={handleCreateServer}
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-5"
          >
            {serverErrorMessage && (
              <div className="flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{serverErrorMessage}</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="mcp-name"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  MCP Server Name <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="mcp-name"
                  placeholder="e.g. Postgres Read-Replica MCP"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="mcp-transport"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  MCP Transport Protocol <span className="text-red-400">*</span>
                </Label>
                <NativeSelect
                  id="mcp-transport"
                  value={transportType}
                  onChange={(e) =>
                    setTransportType(e.target.value as McpTransportType)
                  }
                  className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text"
                >
                  <option value="Stdio">
                    Stdio (Local Subprocess JSON-RPC 2.0)
                  </option>
                  <option value="Sse">
                    SSE (HTTP Server-Sent Events Transport)
                  </option>
                  <option value="StreamableHttp">
                    StreamableHttp (Remote HTTP JSON-RPC 2.0)
                  </option>
                </NativeSelect>
              </div>
            </div>

            {transportType === "Stdio" ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="mcp-cmd"
                    className="block font-mono text-xs font-semibold text-term-text"
                  >
                    Executable Command <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="mcp-cmd"
                    className="font-mono text-xs"
                    placeholder="npx / uvx / node / python / dotnet"
                    value={stdioCommand}
                    onChange={(e) => setStdioCommand(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="mcp-args"
                    className="block font-mono text-xs font-semibold text-term-text"
                  >
                    Process Arguments
                  </Label>
                  <Input
                    id="mcp-args"
                    className="font-mono text-xs"
                    placeholder="-y @modelcontextprotocol/server-filesystem ."
                    value={stdioArgs}
                    onChange={(e) => setStdioArgs(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="mcp-url"
                    className="block font-mono text-xs font-semibold text-term-text"
                  >
                    Remote MCP Endpoint URL{" "}
                    <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="mcp-url"
                    className="font-mono text-xs"
                    placeholder="https://mcp.internal.example.com/v1/rpc"
                    value={endpointUrl}
                    onChange={(e) => setEndpointUrl(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="mcp-auth"
                    className="block font-mono text-xs font-semibold text-term-text"
                  >
                    Authorization Header{" "}
                    <span className="text-term-muted">(optional)</span>
                  </Label>
                  <Input
                    id="mcp-auth"
                    type="password"
                    className="font-mono text-xs"
                    placeholder="Bearer eyJhbGci..."
                    value={authHeader}
                    onChange={(e) => setAuthHeader(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="mcp-desc"
                className="block font-mono text-xs font-semibold text-term-text"
              >
                Description <span className="text-term-muted">(optional)</span>
              </Label>
              <Input
                id="mcp-desc"
                placeholder="What domain systems or tools does this MCP server expose?"
                value={serverDesc}
                onChange={(e) => setServerDesc(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-term-border pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCloseServerModal}
                disabled={createMcpServer.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!serverName.trim() || createMcpServer.isPending}
              >
                {createMcpServer.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Server className="h-3.5 w-3.5" />
                    <span>Save MCP Server</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Register Custom Tool */}
      <Dialog
        open={showCreateTool}
        onOpenChange={(next) => !next && handleCloseToolModal()}
      >
        <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="flex-row items-center gap-2.5 border-b border-border px-5 py-4 pr-12">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm">
                Register Custom Tool with Governance &amp; 25k Token Cap
              </DialogTitle>
              <DialogDescription className="text-xs text-term-muted">
                Classify Data / Action / Agent-as-a-Tool capabilities, assign
                HITL risk levels, and enforce output token limits.
              </DialogDescription>
            </div>
          </DialogHeader>

          <form
            onSubmit={handleRegisterCustomTool}
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-5"
          >
            {toolErrorMessage && (
              <div className="flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{toolErrorMessage}</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="tool-unique-name"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  Unique Identifier <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="tool-unique-name"
                  placeholder="e.g. sql_read_replica_query"
                  value={newToolUniqueName}
                  onChange={(e) => setNewToolUniqueName(e.target.value)}
                  required
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="tool-display-name"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  Display Name <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="tool-display-name"
                  placeholder="e.g. Read-Replica SQL Query"
                  value={newToolDisplayName}
                  onChange={(e) => setNewToolDisplayName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="tool-max-tokens"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  Max Output Tokens (&le; 25k)
                </Label>
                <Input
                  id="tool-max-tokens"
                  type="number"
                  min={256}
                  max={25000}
                  value={newToolMaxTokens}
                  onChange={(e) => setNewToolMaxTokens(Number(e.target.value))}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="tool-category"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  Tool Category (Data / Action / Agent-as-a-Tool)
                </Label>
                <NativeSelect
                  id="tool-category"
                  value={newToolCategory}
                  onChange={(e) =>
                    setNewToolCategory(e.target.value as ToolCategory)
                  }
                  className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text focus:border-phosphor focus:outline-none"
                >
                  <option value="Data">
                    Data Tool (Read-Only / Retrieval / Search)
                  </option>
                  <option value="Action">
                    Action Tool (Side-Effects / Mutation / External API)
                  </option>
                  <option value="AgentAsTool">
                    Agent-as-a-Tool (Sub-Agent Delegation)
                  </option>
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="tool-risk"
                  className="block font-mono text-xs font-semibold text-term-text"
                >
                  Safeguard Risk Level (Low / Medium / High)
                </Label>
                <NativeSelect
                  id="tool-risk"
                  value={newToolRisk}
                  onChange={(e) =>
                    setNewToolRisk(e.target.value as ToolRiskLevel)
                  }
                  className="w-full rounded-md border border-term-control bg-term-void px-3 py-2 font-mono text-xs text-term-text focus:border-phosphor focus:outline-none"
                >
                  <option value="Low">
                    Low Risk — Auto-execute (Read-only / Safe)
                  </option>
                  <option value="Medium">
                    Medium Risk — Reversible side-effects (Logged)
                  </option>
                  <option value="High">
                    High Risk — Destructive / Critical (Requires HITL Approval)
                  </option>
                </NativeSelect>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="tool-desc"
                className="block font-mono text-xs font-semibold text-term-text"
              >
                Description <span className="text-term-muted">(optional)</span>
              </Label>
              <Input
                id="tool-desc"
                placeholder="Describe what this tool does and its operational boundaries..."
                value={newToolDesc}
                onChange={(e) => setNewToolDesc(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="tool-schema"
                className="block font-mono text-xs font-semibold text-term-text"
              >
                Input JSON Schema
              </Label>
              <Textarea
                id="tool-schema"
                rows={3}
                className="font-mono text-xs"
                value={newToolSchema}
                onChange={(e) => setNewToolSchema(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-term-border pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCloseToolModal}
                disabled={registerCustomTool.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={
                  !newToolUniqueName.trim() ||
                  !newToolDisplayName.trim() ||
                  registerCustomTool.isPending
                }
              >
                {registerCustomTool.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Save Tool to Registry</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
