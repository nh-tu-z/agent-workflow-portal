"use client";

import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Cpu,
  GitBranch,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { useAgentsListQuery } from "@/features/agents/api/agent-queries";
import { useWorkflowsListQuery } from "@/features/workflows/api/workflow-queries";
import { useWorkflowRunsListQuery } from "@/features/executions/api/execution-queries";
import { Badge, Button, Card } from "@/shared/ui/primitives";
import { env } from "@/shared/config/env";

export default function PortalDashboardPage() {
  const { data: agents = [] } = useAgentsListQuery();
  const { data: workflows = [] } = useWorkflowsListQuery();
  const { data: runs = [] } = useWorkflowRunsListQuery();

  const primaryWorkflowId =
    workflows[0]?.id ?? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="info">Phase 001 Scaffolding Active</Badge>
            <Badge variant="success">REST + SSE Telemetry Ready</Badge>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Agent Workflow Control Plane
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Connected to .NET Orchestrator Engine at{" "}
            <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-xs text-blue-400">
              {env.NEXT_PUBLIC_API_BASE_URL}
            </code>
          </p>
        </div>

        <Link href={`/workflows/${primaryWorkflowId}/studio`}>
          <Button>
            <span>Launch Visual Workflow Studio</span>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Registered AI Agents</span>
            <Bot className="h-4 w-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">{agents.length}</p>
          <p className="text-xs text-slate-400">
            Multi-provider specialists (OpenAI, Anthropic, Google)
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Workflow DAGs</span>
            <GitBranch className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-white">{workflows.length}</p>
          <p className="text-xs text-slate-400">
            Cycle-checked topological execution graphs
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Recorded Execution Runs</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">{runs.length}</p>
          <p className="text-xs text-slate-400">
            Real-time producer-consumer channel worker
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Architecture & Security</span>
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          </div>
          <p className="text-lg font-bold text-white">Clean + VSA + FSD</p>
          <p className="text-xs text-slate-400">
            No-Auth Seam ready for Phase 002 JWT/OAuth
          </p>
        </Card>
      </div>

      {/* Architectural Highlights & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">
                Backend (.NET Orchestrator) Patterns
              </h2>
            </div>
            <Badge variant="info">.NET + Aspire</Badge>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              • <strong>Pragmatic Clean Architecture + Vertical Slices</strong>:
              Rich Domain DAG cycle detection with self-contained CQRS feature handlers.
            </li>
            <li>
              • <strong>REPR Minimal APIs + RFC 9457 ProblemDetails</strong>:
              Strongly-typed endpoints with standardized error contracts.
            </li>
            <li>
              • <strong>Bounded Channel Execution Engine + SSE</strong>:
              Background worker processes queued runs and streams node telemetry over HTTP SSE.
            </li>
          </ul>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-white">
                Frontend (Next.js Portal) Patterns
              </h2>
            </div>
            <Badge variant="info">App Router + React Flow</Badge>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              • <strong>Feature-Sliced / Bulletproof React</strong>: Strict
              unidirectional imports (<code className="text-blue-400">app → features → shared</code>).
            </li>
            <li>
              • <strong>Isolated Zustand Canvas Store</strong>: Atomic node
              telemetry selectors prevent full-canvas re-renders during live token streaming.
            </li>
            <li>
              • <strong>TanStack Query v5 + Query Key Factories</strong>:
              Centralized REST client with RFC 9457 error normalization and Auth Interceptor Seam.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
