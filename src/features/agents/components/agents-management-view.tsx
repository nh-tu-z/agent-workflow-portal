"use client";

import { useState } from "react";
import { Bot, PlugZap, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  useAgentsListQuery,
  useCreateAgentMutation,
  useDeleteAgentMutation,
} from "../api/agent-queries";
import { AgentConnectionConfigView } from "@/features/agent-config/components/agent-connection-config-view";
import { Badge, Button, Card, Input, Textarea } from "@/shared/ui/primitives";
import { cn } from "@/shared/lib/utils";

export function AgentsManagementView() {
  const { data: agents = [], isLoading } = useAgentsListQuery();
  const createAgent = useCreateAgentMutation();
  const deleteAgent = useDeleteAgentMutation();

  const [activeTab, setActiveTab] = useState<"config" | "registry">("config");
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [modelProvider, setModelProvider] = useState("OpenAI");
  const [modelId, setModelId] = useState("gpt-4o");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [toolsInput, setToolsInput] = useState("web_search, code_interpreter");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !systemPrompt.trim()) return;

    await createAgent.mutateAsync({
      name,
      role,
      description: description || "Autonomous domain specialist agent.",
      modelProvider,
      modelId,
      systemPrompt,
      temperature: 0.2,
      maxTokens: 4096,
      tools: toolsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });

    setName("");
    setRole("");
    setDescription("");
    setSystemPrompt("");
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Tab Switcher: Config AI Agent Account vs Workflow Persona Registry */}
      <div
        role="tablist"
        aria-label="Agent management sections"
        className="flex flex-wrap items-center gap-2 border-b border-term-border pb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "config"}
          onClick={() => setActiveTab("config")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
            activeTab === "config"
              ? "border-emerald-500/40 bg-emerald-500/12 text-phosphor-bright"
              : "border-transparent text-term-muted hover:border-term-border hover:bg-term-surface hover:text-term-text"
          )}
        >
          <PlugZap className="h-4 w-4" />
          <span>Config AI Agent</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "registry"}
          onClick={() => setActiveTab("registry")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
            activeTab === "registry"
              ? "border-emerald-500/40 bg-emerald-500/12 text-phosphor-bright"
              : "border-transparent text-term-muted hover:border-term-border hover:bg-term-surface hover:text-term-text"
          )}
        >
          <Bot className="h-4 w-4" />
          <span className="tabular-nums">
            Workflow Agent Registry ({agents.length})
          </span>
        </button>
      </div>

      {activeTab === "config" ? (
        <AgentConnectionConfigView />
      ) : (
        <div className="space-y-6">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-5">
            <div>
              <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
                AI Agent Registry
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-term-muted">
                Configure reusable LLM specialists, system prompts, and tool
                capabilities for DAG orchestration.
              </p>
            </div>
            <Button onClick={() => setIsCreating((v) => !v)}>
              <Plus className="h-4 w-4" />
              <span>{isCreating ? "Close Form" : "Register New Agent"}</span>
            </Button>
          </header>

          {isCreating && (
            <Card className="border-emerald-500/35 bg-term-surface">
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="flex items-center gap-2 font-mono text-sm font-semibold text-phosphor-bright">
                  <Sparkles className="h-4 w-4" />
                  <span>Create Specialist Agent Definition</span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-agent-name"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      Agent Name *
                    </label>
                    <Input
                      id="reg-agent-name"
                      placeholder="e.g. Data Pipeline Auditor"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-agent-role"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      Role Title *
                    </label>
                    <Input
                      id="reg-agent-role"
                      placeholder="e.g. Senior Data Reliability Specialist"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-model-provider"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      Model Provider
                    </label>
                    <Input
                      id="reg-model-provider"
                      placeholder="OpenAI / Anthropic / Google / Ollama"
                      value={modelProvider}
                      onChange={(e) => setModelProvider(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-model-id"
                      className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                    >
                      Model Identifier
                    </label>
                    <Input
                      id="reg-model-id"
                      className="font-mono text-xs"
                      placeholder="gpt-4o / claude-3-7-sonnet / gemini-2.5-pro"
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-description"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Short Description
                  </label>
                  <Input
                    id="reg-description"
                    placeholder="What problem does this agent solve inside a workflow?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-system-prompt"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    System Prompt &amp; Guardrails *
                  </label>
                  <Textarea
                    id="reg-system-prompt"
                    rows={3}
                    className="font-mono text-xs"
                    placeholder="Define persona, output format constraints, and operational rules..."
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-tools"
                    className="mb-1.5 block font-mono text-xs font-medium text-term-silver"
                  >
                    Enabled Tools (comma-separated)
                  </label>
                  <Input
                    id="reg-tools"
                    className="font-mono text-xs"
                    placeholder="web_search, sql_executor, schema_validator"
                    value={toolsInput}
                    onChange={(e) => setToolsInput(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreating(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createAgent.isPending}>
                    {createAgent.isPending ? "Saving..." : "Create Agent"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  aria-busy="true"
                  className="h-52 animate-pulse bg-term-surface/60"
                />
              ))}
            </div>
          ) : agents.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-term-control bg-term-elevated text-term-muted">
                <Bot className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-mono text-base font-semibold text-term-bright">
                No Specialist Agents Registered
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-term-muted">
                Register reusable specialist agent personas with prompts and
                tool bindings to assign them to nodes inside your DAG workflows.
              </p>
              <Button
                className="mt-4"
                size="sm"
                onClick={() => setIsCreating(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Register First Agent</span>
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <Card
                  key={agent.id}
                  className="flex flex-col justify-between transition-colors duration-150 hover:border-term-control"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
                          <Bot className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-mono text-sm font-semibold text-term-bright">
                            {agent.name}
                          </h3>
                          <p className="truncate text-xs text-term-muted">
                            {agent.role}
                          </p>
                        </div>
                      </div>
                      <Badge variant="info">
                        {agent.modelProvider}/{agent.modelId}
                      </Badge>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-term-silver">
                      {agent.description}
                    </p>

                    <div className="mt-3 rounded-md border border-term-border bg-term-void p-3">
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                        System Prompt
                      </p>
                      <p className="mt-1 line-clamp-2 font-mono text-xs leading-relaxed text-term-text">
                        {agent.systemPrompt}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-term-border pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-term-muted" />
                      {agent.tools.map((tool) => (
                        <Badge key={tool} variant="default">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteAgent.mutate(agent.id)}
                      title="Delete Agent"
                      aria-label={`Delete ${agent.name}`}
                      className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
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
