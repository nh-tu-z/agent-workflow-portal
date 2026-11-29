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
import { ActiveAgentUsageOverviewCard } from "@/features/agent-config/components/active-agent-usage-overview-card";
import { Badge, Button, Card } from "@/shared/ui/primitives";
import { env } from "@/shared/config/env";

const backendPatterns = [
  {
    title: "Pragmatic Clean Architecture + Vertical Slices",
    detail:
      "Rich Domain DAG cycle detection with self-contained CQRS feature handlers.",
  },
  {
    title: "REPR Minimal APIs + RFC 9457 ProblemDetails",
    detail: "Strongly-typed endpoints with standardized error contracts.",
  },
  {
    title: "Bounded Channel Execution Engine + SSE",
    detail:
      "Background worker processes queued runs and streams node telemetry over HTTP SSE.",
  },
];

const frontendPatterns = [
  {
    title: "Feature-Sliced / Bulletproof React",
    detail: "Strict unidirectional imports across ",
    code: "app -> features -> shared",
  },
  {
    title: "Isolated Zustand Canvas Store",
    detail:
      "Atomic node telemetry selectors prevent full-canvas re-renders during live token streaming.",
  },
  {
    title: "TanStack Query v5 + Query Key Factories",
    detail:
      "Centralized REST client with RFC 9457 error normalization and Auth Interceptor Seam.",
  },
];

export default function PortalDashboardPage() {
  const { data: agents = [] } = useAgentsListQuery();
  const { data: workflows = [] } = useWorkflowsListQuery();
  const { data: runs = [] } = useWorkflowRunsListQuery();

  const primaryWorkflowId =
    workflows[0]?.id ?? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

  return (
    <div className="space-y-8">
      {/* Control Plane Header — heading leads without kicker eyebrow */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-term-border pb-6">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
              Agent Workflow Control Plane
            </h1>
            <Badge variant="info">PHASE_001</Badge>
            <Badge variant="success">REST + SSE READY</Badge>
          </div>
          <p className="text-sm text-term-muted">
            Connected to .NET Orchestrator Engine at{" "}
            <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-xs text-phosphor-bright">
              {env.NEXT_PUBLIC_API_BASE_URL}
            </code>
          </p>
        </div>

        <Link href={`/workflows/${primaryWorkflowId}/studio`}>
          <Button>
            <span>Launch Visual Studio</span>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </header>

      {/* Unified Instrument Telemetry Strip */}
      <section aria-label="Control plane metrics">
        <div className="grid gap-px overflow-hidden rounded-lg border border-term-border bg-term-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Registered Agents
              </span>
              <Bot className="h-4 w-4 text-phosphor-bright" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {agents.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted">
              Multi-provider specialists (OpenAI, Anthropic, Google)
            </p>
          </div>

          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Active Workflow DAGs
              </span>
              <GitBranch className="h-4 w-4 text-tealSig" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {workflows.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted">
              Cycle-checked topological execution graphs
            </p>
          </div>

          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Execution Runs
              </span>
              <Activity className="h-4 w-4 text-term-silver" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-term-bright">
              {runs.length}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted">
              Real-time producer-consumer channel worker
            </p>
          </div>

          <div className="flex flex-col bg-term-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-term-muted">
                Architecture
              </span>
              <ShieldCheck className="h-4 w-4 text-term-silver" />
            </div>
            <p className="mt-3 flex min-h-8 items-center font-mono text-base font-semibold tracking-tight text-term-bright">
              Clean + VSA + FSD
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted">
              No-Auth Seam ready for Phase 002 JWT/OAuth
            </p>
          </div>
        </div>
      </section>

      {/* Connected AI Agent Subscription Usage & Quota Limits Section */}
      <ActiveAgentUsageOverviewCard />

      {/* Architectural Highlights */}
      <section
        aria-label="System architecture patterns"
        className="grid gap-6 lg:grid-cols-2"
      >
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-term-border pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
                <Cpu className="h-4 w-4" />
              </div>
              <h2 className="font-mono text-sm font-semibold text-term-bright">
                Backend (.NET Orchestrator) Patterns
              </h2>
            </div>
            <Badge variant="info">.NET + ASPIRE</Badge>
          </div>

          <dl className="divide-y divide-term-border">
            {backendPatterns.map((item) => (
              <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                <dt className="text-xs font-semibold text-term-text">
                  {item.title}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-term-muted">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-term-border pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-teal-400/35 bg-teal-400/10 text-tealSig">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="font-mono text-sm font-semibold text-term-bright">
                Frontend (Next.js Portal) Patterns
              </h2>
            </div>
            <Badge variant="info">APP ROUTER + FLOW</Badge>
          </div>

          <dl className="divide-y divide-term-border">
            {frontendPatterns.map((item) => (
              <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                <dt className="text-xs font-semibold text-term-text">
                  {item.title}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-term-muted">
                  {item.detail}
                  {item.code && (
                    <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-xs text-phosphor-bright">
                      {item.code}
                    </code>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </section>
    </div>
  );
}
