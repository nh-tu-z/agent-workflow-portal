# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

External developers and technical teams evaluating and using a commercial multi-tenant web portal to connect their existing AI coding-agent accounts, monitor model quota availability, and orchestrate multi-agent workflows.

## Product Purpose

Provide a unified control plane and visual workflow studio where developers and technical teams connect AI coding-agent subscriptions, monitor real-time per-model quota limits and reset windows, register reusable specialist agent personas, design cycle-checked DAG workflows, and observe live and historical multi-agent execution runs.

## Positioning

A unified AI coding-agent subscription hub paired with a visual DAG workflow orchestrator: rather than requiring teams to wire raw LLM API keys into a generic automation builder, the product connects existing developer AI coding-agent accounts (starting with Google Antigravity, with Anthropic Claude, Cursor AI, GitHub Copilot, and OpenAI Codex planned), surfaces live per-model quota limits alongside workflow operations, and runs validated multi-agent DAGs with real-time per-node SSE telemetry backed by a `.NET` orchestrator engine.

## Operating Context

- **Two primary operating modes**:
  - **Management & Observability Portal** (`/` Overview & Active Quota Limits, `/agents` Account Config & Specialist Agent Registry, `/agent-config` Provider Connection Config, `/workflows` DAG Catalog, `/executions` Execution History & Step Telemetry).
  - **Full-Screen Visual Workflow Studio** (`/workflows/[workflowId]/studio`) for editing node-based DAG topologies, inspecting node configuration, and triggering/monitoring live runs.
- **Backend integration**: Communicates with the companion `.NET Agent Workflow Orchestrator` via REST APIs (OpenAPI 3.1 typed contracts, RFC 9457 `ProblemDetails` error handling) and HTTP Server-Sent Events (SSE) streams (`/api/v1/runs/{runId}/stream`).
- **Account connection & quota workflow**: Supports three Google Antigravity credential sources (`AutoLocalDetect`, `CustomLocalFile`, `ManualToken`), pre-save and post-save `Test Connection` diagnostics, and periodic quota polling against `cloudcode-pa.googleapis.com` (5-minute interval to respect upstream `429` rate limits).

## Capabilities and Constraints

### Confirmed Shipped Capabilities (Current Codebase)
- **Overview Control Plane (`/`)**: Displays counts of registered agents, active workflow DAGs, and execution runs, plus `ActiveAgentUsageOverviewCard` showing connected provider status, per-model remaining quota percentages, exhaustion states, and reset countdowns.
- **AI Agent Account Connection Config (`/agent-config`, `/agents` Config tab)**: 5-provider selector grid (Google Antigravity supported; Claude, Cursor, GitHub Copilot, and OpenAI Codex visibly marked as upcoming/disabled), CRUD configuration for a single active account, and live connection test diagnostics with model quota preview.
- **Workflow Agent Registry (`/agents` Registry tab)**: Create, browse, and delete reusable specialist agent definitions (name, role, description, model provider/ID, system prompt, temperature, max tokens, tools).
- **Workflows Catalog (`/workflows`)**: List existing DAG workflows and initialize new starter DAGs.
- **Visual Workflow Studio (`/workflows/[workflowId]/studio`)**: `@xyflow/react` canvas with `Trigger`, `Agent`, `Condition`, and `Output` nodes, node inspector, backend DAG cycle validation on save, isolated Zustand store with atomic per-node SSE telemetry updates, live execution console, and an offline simulated run fallback when the backend is unavailable.
- **Execution Runs & Telemetry (`/executions`)**: Inspect historical workflow runs, step-level output snapshots, durations, token usage, and final synthesized artifacts.

### Technical & Operational Constraints
- **External `.NET` Orchestrator dependency**: Requires `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:5080`) for live persistence, DAG validation, provider tests, quota polling, and SSE run streaming.
- **Single active AI agent account**: Current Phase 002 data model supports one active connected AI agent account at a time.
- **Quota polling rate limit**: Active usage polling is bounded (2-minute stale window, 5-minute refetch interval) to avoid upstream `429` rate limits.
- **Architecture guardrails**: Unidirectional Feature-Sliced / Bulletproof React structure (`src/app -> src/features -> src/shared`) with OpenAPI-synced DTOs (`src/shared/api/schema.d.ts`).
- **Auth seam**: Current codebase runs without authentication, with an auth interceptor seam prepared in `src/shared/api/client.ts` for future auth rollout.

### Explicitly Undecided Product Facts
- **Commercial brand identity**: Final public product name, domain, logo assets, and brand voice are undecided (codebase currently uses working titles `Agent Workflow Portal` and `Agent Orchestrator`).
- **Multi-tenancy, auth & commercialization**: Tenant isolation model, authentication/RBAC, pricing/packaging, and how external cloud tenants connect local vs. remote agent credentials are not yet decided or implemented.
- **Additional provider rollout**: Support timelines and credential flows for Anthropic Claude, Cursor AI, GitHub Copilot, and OpenAI Codex are undecided.
- **UI language scope**: Current UI copy is English while internal implementation docs are written in Vietnamese; whether multi-language localization is a product requirement is undecided.
- **Dev scaffolding copy**: Current Phase 001/002 architecture callout cards on `/` and the sidebar auth-seam notice reflect early scaffolding; whether to retain or replace them for external users is undecided.

## Evidence on Hand

- Working Next.js 15 / React 19 frontend codebase (`src/app/`, `src/features/`, `src/shared/`) covering Overview, AI Agent Config, Agent Registry, Workflows, Visual Workflow Studio, and Execution Runs.
- Technical architecture and feature plans in `docs/implementation/001-scaffolding-project/tech-stack-and-architecture-patterns.md` and `docs/implementation/002-connect-agent-and-usage-limit-view.md`.
- Typed backend API contracts in `src/shared/api/schema.d.ts`.
- **Absences (do not fabricate)**: No customer testimonials, user quotes, customer logos, case studies, press coverage, pricing tiers, SLA guarantees, compliance certifications, or verified performance benchmarks exist yet.

## Product Principles

1. **Quota visibility belongs beside orchestration**: Developers should see connected account health, remaining per-model quota, and reset timing before committing to a multi-agent workflow run.
2. **Honest capability boundaries**: Keep shipped features (Google Antigravity connection, single active account, auth seam) distinct from planned roadmap capabilities (multi-tenancy, additional providers) and never fabricate social proof, pricing, or readiness claims.
3. **Node-level live observability without studio lag**: Preserve responsive visual DAG authoring and atomic per-node SSE telemetry so teams can trace streaming outputs, latency, and failures step by step.
4. **Actionable contract and graph feedback**: Surface backend DAG validation errors, connection diagnostics, and RFC 9457 `ProblemDetails` directly where users configure agents and graphs.
