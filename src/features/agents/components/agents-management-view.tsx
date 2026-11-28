"use client";

import { useState } from "react";
import { Bot, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  useAgentsListQuery,
  useCreateAgentMutation,
  useDeleteAgentMutation,
} from "../api/agent-queries";
import { Badge, Button, Card, Input, Textarea } from "@/shared/ui/primitives";

export function AgentsManagementView() {
  const { data: agents = [], isLoading } = useAgentsListQuery();
  const createAgent = useCreateAgentMutation();
  const deleteAgent = useDeleteAgentMutation();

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AI Agent Registry
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configure reusable LLM specialists, system prompts, and tool capabilities for DAG orchestration.
          </p>
        </div>
        <Button onClick={() => setIsCreating((v) => !v)}>
          <Plus className="h-4 w-4" />
          <span>{isCreating ? "Close Form" : "Register New Agent"}</span>
        </Button>
      </div>

      {isCreating && (
        <Card className="border-blue-500/30 bg-slate-900/90">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-400">
              <Sparkles className="h-4 w-4" />
              <span>Create Specialist Agent Definition</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Agent Name *
                </label>
                <Input
                  placeholder="e.g. Data Pipeline Auditor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Role Title *
                </label>
                <Input
                  placeholder="e.g. Senior Data Reliability Specialist"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Model Provider
                </label>
                <Input
                  placeholder="OpenAI / Anthropic / Google / Ollama"
                  value={modelProvider}
                  onChange={(e) => setModelProvider(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Model Identifier
                </label>
                <Input
                  placeholder="gpt-4o / claude-3-7-sonnet / gemini-2.5-pro"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Short Description
              </label>
              <Input
                placeholder="What problem does this agent solve inside a workflow?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                System Prompt & Guardrails *
              </label>
              <Textarea
                rows={3}
                placeholder="Define persona, output format constraints, and operational rules..."
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Enabled Tools (comma-separated)
              </label>
              <Input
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
            <Card key={i} className="h-52 animate-pulse bg-slate-900/40" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card
              key={agent.id}
              className="flex flex-col justify-between transition-all hover:border-slate-700"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/30">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{agent.name}</h3>
                      <p className="text-xs text-slate-400">{agent.role}</p>
                    </div>
                  </div>
                  <Badge variant="info">
                    {agent.modelProvider}/{agent.modelId}
                  </Badge>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-300">
                  {agent.description}
                </p>

                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    System Prompt
                  </p>
                  <p className="mt-1 line-clamp-2 font-mono text-xs text-slate-300">
                    {agent.systemPrompt}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5 text-slate-500" />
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
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
