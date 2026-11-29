"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  FileCode2,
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
  ShieldCheck,
  Terminal,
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
import type {
  McpTransportType,
  RegisteredToolDto,
  ToolCategory,
  ToolInvocationOutcomeDto,
  ToolRiskLevel,
  ToolSourceType,
} from "@/shared/api/schema";
import { Badge, Button, Card, Input, Textarea } from "@/shared/ui/primitives";
import { cn, formatDateTime } from "@/shared/lib/utils";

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
  };

  const handleRegisterCustomTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolUniqueName.trim() || !newToolDisplayName.trim()) return;

    await registerCustomTool.mutateAsync({
      uniqueName: newToolUniqueName,
      displayName: newToolDisplayName,
      description: newToolDesc,
      category: newToolCategory,
      riskLevel: newToolRisk,
      requiresApproval: newToolRisk === "High",
      maxOutputTokens: Math.min(25000, Math.max(256, newToolMaxTokens)),
      inputJsonSchema: newToolSchema,
      isEnabled: true,
    });

    setNewToolUniqueName("");
    setNewToolDisplayName("");
    setNewToolDesc("");
    setShowCreateTool(false);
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

    const result = await invokeToolPreview.mutateAsync({
      uniqueName: testingTool.uniqueName,
      argumentsJson: payload,
    });
    setInvocationOutcome(result);
  };

  const handleFetchPage = async (cursor: string, targetPage: number) => {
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
  };

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName.trim()) return;

    const headers: Record<string, string> = {};
    if (authHeader.trim()) {
      headers["Authorization"] = authHeader.trim();
    }

    await createMcpServer.mutateAsync({
      name: serverName,
      description: serverDesc,
      transportType,
      isEnabled: true,
      command: transportType === "Stdio" ? stdioCommand : null,
      arguments: transportType === "Stdio" ? stdioArgs : null,
      endpointUrl: transportType !== "Stdio" ? endpointUrl : null,
      headers: transportType !== "Stdio" ? headers : null,
    });

    setServerName("");
    setServerDesc("");
    setShowCreateServer(false);
  };

  const handleTestServer = async (id: string) => {
    setServerFeedback(null);
    const res = await testMcpConnection.mutateAsync(id);
    setServerFeedback(
      `[${res.serverName}] ${res.message} (${res.latencyMs}ms)`
    );
  };

  const handleSyncServer = async (id: string) => {
    setServerFeedback(null);
    const res = await syncMcpTools.mutateAsync(id);
    setServerFeedback(
      `[${res.mcpServerName}] Synced ${res.discoveredCount} tools (${res.createdCount} new, ${res.updatedCount} updated) with auto Data/Action & Risk classification.`
    );
  };

  const dataToolsCount = tools.filter((t) => t.category === "Data").length;
  const actionToolsCount = tools.filter((t) => t.category === "Action").length;
  const agentToolsCount = tools.filter(
    (t) => t.category === "AgentAsTool"
  ).length;
  const highRiskCount = tools.filter((t) => t.riskLevel === "High").length;

  return (
    <div className="space-y-6">
      {/* Header & Architecture Layer 2 Overview */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="info">LAYER 2 &amp; 6 • ANTHROPIC AGENT GUIDE</Badge>
            <Badge variant="success">OUTPUT GUARD &lt; 25,000 TOKENS</Badge>
          </div>
          <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight text-term-bright">
            MCP Client &amp; Tool Registry
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-term-muted">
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
              setActiveTab("mcp-servers");
              setShowCreateServer(true);
            }}
          >
            <Server className="h-4 w-4" />
            <span>+ Connect MCP Server</span>
          </Button>
          <Button
            onClick={() => {
              setActiveTab("registry");
              setShowCreateTool((v) => !v);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>+ Register Tool</span>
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

      {activeTab === "registry" ? (
        <div className="space-y-5">
          {/* Create Custom Tool Form */}
          {showCreateTool && (
            <Card className="border-emerald-500/35 bg-term-surface">
              <form onSubmit={handleRegisterCustomTool} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-sm font-semibold text-phosphor-bright">
                    <Wrench className="h-4 w-4" />
                    <span>
                      Register Custom Tool with Governance &amp; 25k Token Cap
                    </span>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label
                      htmlFor="tool-unique-name"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      Unique Tool Identifier *
                    </label>
                    <Input
                      id="tool-unique-name"
                      placeholder="e.g. sql_read_replica_query"
                      value={newToolUniqueName}
                      onChange={(e) => setNewToolUniqueName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tool-display-name"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      Display Name *
                    </label>
                    <Input
                      id="tool-display-name"
                      placeholder="e.g. Read-Replica SQL Query"
                      value={newToolDisplayName}
                      onChange={(e) => setNewToolDisplayName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tool-max-tokens"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      Max Output Tokens (&le; 25,000 hard limit)
                    </label>
                    <Input
                      id="tool-max-tokens"
                      type="number"
                      min={256}
                      max={25000}
                      value={newToolMaxTokens}
                      onChange={(e) =>
                        setNewToolMaxTokens(Number(e.target.value))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tool-category"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      Tool Category (Data / Action / Agent-as-a-Tool)
                    </label>
                    <select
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
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tool-risk"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      Safeguard Risk Level (Low / Medium / High)
                    </label>
                    <select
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
                        High Risk — Destructive / Critical (Requires HITL
                        Approval)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tool-desc"
                    className="mb-1.5 block font-mono text-xs text-term-silver"
                  >
                    Description
                  </label>
                  <Input
                    id="tool-desc"
                    placeholder="Describe what this tool does and its operational boundaries..."
                    value={newToolDesc}
                    onChange={(e) => setNewToolDesc(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="tool-schema"
                    className="mb-1.5 block font-mono text-xs text-term-silver"
                  >
                    Input JSON Schema
                  </label>
                  <Textarea
                    id="tool-schema"
                    rows={2}
                    className="font-mono text-xs"
                    value={newToolSchema}
                    onChange={(e) => setNewToolSchema(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateTool(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={registerCustomTool.isPending}>
                    {registerCustomTool.isPending
                      ? "Registering..."
                      : "Save Tool to Registry"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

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

              <select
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
              </select>

              <select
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
              </select>

              <select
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
              </select>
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

                        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-term-muted">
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
                        <label
                          htmlFor="gov-category"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Classification (Data vs Action vs Agent-as-a-Tool)
                        </label>
                        <select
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
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="gov-risk"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Risk Level Safeguard (Low / Medium / High)
                        </label>
                        <select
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
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="gov-max-tokens"
                          className="mb-1.5 block font-mono text-xs text-term-silver"
                        >
                          Max Output Tokens Budget (Hard Limit &le; 25,000)
                        </label>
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
                        <p className="mt-1 font-mono text-[11px] text-term-muted">
                          Outputs exceeding this threshold are automatically
                          truncated and stored in the pagination cursor cache.
                        </p>
                      </div>

                      <div className="space-y-2 rounded-md border border-term-border bg-term-void p-3 font-mono text-xs">
                        <label className="flex items-center gap-2 text-term-text">
                          <input
                            type="checkbox"
                            checked={editRequiresApproval}
                            onChange={(e) =>
                              setEditRequiresApproval(e.target.checked)
                            }
                          />
                          <span>
                            Require HITL Operator Approval (WaitingForApproval)
                          </span>
                        </label>

                        <label className="flex items-center gap-2 text-term-text">
                          <input
                            type="checkbox"
                            checked={editEnabled}
                            onChange={(e) => setEditEnabled(e.target.checked)}
                          />
                          <span>Tool Enabled in Registry</span>
                        </label>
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
                      <label
                        htmlFor="test-tool-args"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Arguments Payload (JSON)
                      </label>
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
          {serverFeedback && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-phosphor-bright">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{serverFeedback}</span>
            </div>
          )}

          {showCreateServer && (
            <Card className="border-emerald-500/35 bg-term-surface">
              <form onSubmit={handleCreateServer} className="space-y-4">
                <div className="flex items-center gap-2 font-mono text-sm font-semibold text-phosphor-bright">
                  <Server className="h-4 w-4" />
                  <span>
                    Register Model Context Protocol (MCP) Server Connection
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="mcp-name"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      MCP Server Name *
                    </label>
                    <Input
                      id="mcp-name"
                      placeholder="e.g. Postgres Read-Replica MCP"
                      value={serverName}
                      onChange={(e) => setServerName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mcp-transport"
                      className="mb-1.5 block font-mono text-xs text-term-silver"
                    >
                      MCP Transport Protocol *
                    </label>
                    <select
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
                    </select>
                  </div>
                </div>

                {transportType === "Stdio" ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="mcp-cmd"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Executable Command *
                      </label>
                      <Input
                        id="mcp-cmd"
                        className="font-mono text-xs"
                        placeholder="npx / uvx / node / python / dotnet"
                        value={stdioCommand}
                        onChange={(e) => setStdioCommand(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="mcp-args"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Process Arguments
                      </label>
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
                    <div>
                      <label
                        htmlFor="mcp-url"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Remote MCP Endpoint URL *
                      </label>
                      <Input
                        id="mcp-url"
                        className="font-mono text-xs"
                        placeholder="https://mcp.internal.example.com/v1/rpc"
                        value={endpointUrl}
                        onChange={(e) => setEndpointUrl(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="mcp-auth"
                        className="mb-1.5 block font-mono text-xs text-term-silver"
                      >
                        Authorization Header (Optional)
                      </label>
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

                <div>
                  <label
                    htmlFor="mcp-desc"
                    className="mb-1.5 block font-mono text-xs text-term-silver"
                  >
                    Description
                  </label>
                  <Input
                    id="mcp-desc"
                    placeholder="What domain systems or tools does this MCP server expose?"
                    value={serverDesc}
                    onChange={(e) => setServerDesc(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateServer(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMcpServer.isPending}>
                    {createMcpServer.isPending
                      ? "Connecting..."
                      : "Save MCP Server"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {serversLoading ? (
            <Card className="h-44 animate-pulse bg-term-surface/50" />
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
    </div>
  );
}
