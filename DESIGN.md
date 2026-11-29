---
name: Agent Workflow Portal
description: Phosphor Emerald CRT terminal control plane and visual DAG workflow studio for AI coding-agent orchestration.
colors:
  primary: "#22c55e"
  primary-hover: "#4ade80"
  primary-deep: "#16a34a"
  primary-ink: "#041108"
  secondary-teal: "#2dd4bf"
  secondary-teal-soft: "#5eead4"
  status-emerald: "#4ade80"
  status-emerald-text: "#86efac"
  status-amber: "#facc15"
  status-amber-text: "#fde047"
  status-red: "#ef4444"
  status-red-bright: "#f87171"
  status-red-text: "#fca5a5"
  node-purple: "#c084fc"
  term-void: "#040705"
  term-bg: "#060a08"
  term-surface: "#0d1410"
  term-elevated: "#142019"
  term-border: "#1c2b22"
  term-control: "#2a4033"
  term-muted: "#7f9f8b"
  term-silver: "#a7c4b2"
  term-text: "#d9f0e0"
  term-bright: "#f0fdf4"
typography:
  headline:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'IBM Plex Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "0em"
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.05em"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.term-elevated}"
    textColor: "{colors.term-text}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-secondary-hover:
    backgroundColor: "{colors.term-control}"
    textColor: "{colors.term-bright}"
    rounded: "{rounded.md}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.term-text}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-danger:
    backgroundColor: "{colors.status-red}"
    textColor: "{colors.term-bright}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.term-silver}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  badge-default:
    backgroundColor: "{colors.term-elevated}"
    textColor: "{colors.term-silver}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-success:
    backgroundColor: "rgba(34, 197, 94, 0.1)"
    textColor: "{colors.status-emerald-text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-warning:
    backgroundColor: "rgba(250, 204, 21, 0.1)"
    textColor: "{colors.status-amber-text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-danger:
    backgroundColor: "rgba(239, 68, 68, 0.1)"
    textColor: "{colors.status-red-text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-info:
    backgroundColor: "rgba(45, 212, 191, 0.1)"
    textColor: "{colors.secondary-teal-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  card:
    backgroundColor: "{colors.term-surface}"
    textColor: "{colors.term-text}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input:
    backgroundColor: "{colors.term-void}"
    textColor: "{colors.term-bright}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.term-muted}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  nav-item-active:
    backgroundColor: "rgba(34, 197, 94, 0.12)"
    textColor: "{colors.primary-hover}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  studio-node:
    backgroundColor: "{colors.term-surface}"
    textColor: "{colors.term-text}"
    rounded: "{rounded.lg}"
    padding: "14px"
    width: "256px"
---

# Design System: Agent Workflow Portal

## Overview

**Creative North Star: "The Phosphor Emerald Terminal Console"**

Agent Workflow Portal is a clinical, high-contrast Phosphor Emerald CRT terminal interface built for developers orchestrating multi-agent DAG workflows and live subscription quotas. Inspired by precision Unix terminals and modern TUI instruments, its deep green-tinted carbon grounds recede behind razor-sharp `1px` wireframes so live model quota limits, DAG topologies, and real-time Server-Sent Events (SSE) streams read immediately without visual fatigue.

Every visual decision serves operational scanability across the Management & Observability Portal and the full-screen Visual Workflow Studio. Hierarchy pairs `JetBrains Mono` chrome, headings, controls, and telemetry readouts with crisp `IBM Plex Sans` descriptive copy, razor-tight `2px–8px` terminal radii, and a disciplined phosphor palette free of cheesy scanline clutter or neon glow bloat.

**Key Characteristics:**
- Dark-first (`color-scheme: dark`) Phosphor Emerald CRT palette grounded on carbon-black `#060a08` and deep `#040705` recessed wells.
- High-contrast primary actions: vibrant Phosphor Emerald (`#22c55e`) paired with Terminal Ink (`#041108`) labels (> 9.5:1 contrast), complemented by Teal Signal (`#2dd4bf`) for DAG graph topology and informational telemetry.
- Authentic TUI geometry: tight `2px` progress bars, `4px` monospace status tags, `6px` controls, and `8px` wireframe containers.
- Tonal surface layering and crisp `1px` borders by default, reserving drop shadows and `2px` halos exclusively for floating DAG nodes and active/running execution states.

## Colors

A carbon-black, subtly green-tinted terminal neutral scale anchored by Phosphor Emerald primary controls, Teal Signal topology accents, and unmistakable semantic status hues.

### Primary
- **Phosphor Emerald** (`#22c55e`): Primary CTA fills (`Launch Visual Studio`, `Save Configuration`, `Trigger Live Run`) paired with **Terminal Ink** (`#041108`) text for > 9.5:1 legibility, plus MiniMap node markers and healthy quota fill bars.
- **Bright Phosphor** (`#4ade80`): Primary hover fill, active sidebar/tab foreground, inline endpoint highlights, and DAG target handles.
- **Deep Phosphor** (`#16a34a`): Active pressed state for primary buttons.

### Secondary
- **Teal Signal** (`#2dd4bf`) / **Soft Teal** (`#5eead4`): Structural accent for DAG workflow icons (`GitBranch`, `Layers`), Studio `Agent` node badges, outgoing React Flow source handles, diagnostic `Test Connection` outline buttons, and informational badges.

### Tertiary
- **Telemetry Emerald** (`#4ade80`) / **Phosphor Mint** (`#86efac`): Connected account confirmation, succeeded execution runs/steps, final synthesized artifact frames, and `Trigger` nodes in the Studio.
- **Amber Phosphor** (`#facc15`) / **Amber Readout** (`#fde047`): Active `Running` node halos and spinners, low-quota warning states (`≤25%` remaining), `Condition` routing nodes, unsaved-change badges, and the Auth Mode seam notice.
- **Fault Red** (`#ef4444`) / **Red Bright** (`#f87171`) / **Red Readout** (`#fca5a5`): Destructive button fills (`Delete Config`), exhausted quota tiles (`0%`), failed connection tests, and failed run steps.
- **Terminal Violet** (`#c084fc`): Reserved strictly for `Output` sink nodes in the Visual Workflow Studio toolbar and canvas.

### Neutral
- **Deep CRT Well** (`#040705`): Persistent sidebar column, recessed inputs/textareas, prompt previews, code chips, and the live SSE telemetry console.
- **Carbon Terminal Ground** (`#060a08`): Document ground, portal `<main>` canvas, and React Flow studio canvas backdrop.
- **CRT Console Surface** (`#0d1410`): Primary elevated panels, cards, unified telemetry strip cells, Studio toolbar, inspector sidebar, and floating DAG nodes.
- **Elevated Terminal Surface** (`#142019`): Secondary button fills, default badge backgrounds, and hover highlights.
- **Terminal Gridline** (`#1c2b22`): Universal `1px` borders, dividers, progress bar tracks, and the `20px` React Flow dot matrix.
- **Tactile Wireframe** (`#2a4033`): Input borders, outline button strokes, resting Studio node borders, and default React Flow edge strokes.
- **Muted Phosphor** (`#7f9f8b`): Secondary descriptions, placeholders, timestamps, model IDs, and inactive sidebar links (all ≥ 6.0:1 AA contrast on `#0d1410` and `#060a08`).
- **Soft Phosphor** (`#a7c4b2`): Form labels, card summaries, ghost button labels, and prompt preview text.
- **Terminal Mint-White** (`#d9f0e0`): Default body foreground and control text.
- **Phosphor White** (`#f0fdf4`): Headings, KPI figures, active card titles, and focused input values.

### Named Rules
**The Terminal Ink Contrast Rule.** Never put white text on bright Phosphor Emerald (`#22c55e`) primary buttons—always pair Phosphor fills with Terminal Ink (`#041108`) for crisp > 9.5:1 legibility.

**The Telemetry-Only Warning Rule.** Yellow Amber and Fault Red are reserved strictly for live running state, low/exhausted quota thresholds, unsaved changes, auth notices, or destructive actions—never decoration.

## Typography

**Display / Headline & Chrome Font:** `JetBrains Mono` (`var(--font-mono)`, fallback `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) drives page titles, card titles, sidebar links, buttons, badges, KPI counters, and every machine readout.
**Body Font:** `IBM Plex Sans` (`var(--font-sans)`, fallback `ui-sans-serif, system-ui, sans-serif`) carries multi-line descriptions, subtitles, and explanatory helper copy for effortless scanning.
**Label / Mono Font:** `JetBrains Mono` with `tabular-nums` for all live counters, percentages, durations, token counts, Run IDs, endpoints, JSON payloads, and SSE logs.

**Character:** Authentic TUI precision—`JetBrains Mono` frames the console chrome and data instrumentation while `IBM Plex Sans` keeps longer explanations calm and readable.

### Hierarchy
- **Headline** (`JetBrains Mono`, `700`, `24px` / `1.5rem`, line-height `1.33`, tracking `-0.025em`): Page-level titles and KPI counters in Phosphor White (`#f0fdf4`).
- **Title** (`JetBrains Mono`, `600`, `16px` / `1rem` or `14px` / `0.875rem`, line-height `1.5`): Card headers, active usage titles, workflow/agent names, and Studio toolbar title.
- **Body** (`IBM Plex Sans`, `400`, `14px` / `0.875rem`, line-height `1.43`): Page subtitles and form values. Compact descriptions step down to `12px` (`0.75rem`, line-height `1.625`).
- **Label** (`JetBrains Mono`, `600`, `12px` / `0.75rem`, line-height `1.33`, tracking `0.05em`, uppercase): Telemetry strip headers, `NODE INSPECTOR` / `REAL-TIME SSE TELEMETRY` overlines, form labels, and uppercase status badges.
- **Mono** (`JetBrains Mono`, `400`, `12px` / `0.75rem`, line-height `1.5`): Endpoints, model IDs, Run IDs, file paths, system prompts, JSON payloads, and SSE event logs.

### Named Rules
**The Strict Ramp Floor Rule.** No UI text drops below `12px` (`0.75rem`). Establish micro-hierarchy with uppercase tracking, `JetBrains Mono` weight, and Muted Phosphor (`#7f9f8b`) contrast rather than unreadable sub-12px micro-text.

## Layout

Two full-viewport (`100vh`) responsive workspace shells:

- **Portal Shell (`/`, `/agents`, `/agent-config`, `/workflows`, `/executions`)**: Persistent `256px` left sidebar (`#040705`) on `lg` (`≥1024px`) viewports, collapsing into a compact `56px` top bar with a slide-over drawer on mobile/tablet (`<1024px`). The scrollable `<main>` canvas (`#060a08`) pads at `16px/20px` on mobile up to `32px/28px` on desktop inside a `max-w-7xl` container.
- **Visual Workflow Studio Shell (`/workflows/[workflowId]/studio`)**: Edge-to-edge overflow-locked stack with a compact top toolbar, flexible React Flow canvas (`#060a08` with `20px` `#1c2b22` dot matrix), and a `384px` right utility rail (Node Inspector on top, `288px` SSE Telemetry Console below) that collapses into a toggleable drawer on `<1024px`.

## Elevation & Depth

This system uses **tonal layering with `1px` wireframe borders** rather than drop-shadow elevation:

1. **Deep CRT Wells (`#040705`)**: Sidebar, form inputs, prompt previews, code chips, and the live SSE log console sit recessed beneath the ground.
2. **Carbon Ground (`#060a08`)**: Workspace backdrop and React Flow graph canvas.
3. **CRT Console Surfaces (`#0d1410` + `1px` `#1c2b22` border)**: Flat cards, unified telemetry strip cells, toolbar, and inspector rail.
4. **Floating Canvas Nodes & Active Halos**: Structural `shadow-lg shadow-black/50` belongs exclusively on draggable `StudioCustomNode` cards, with `2px` Phosphor/Amber rings signaling selection or live execution.

### Shadow Vocabulary
- **Primary Action Anchor** (`box-shadow: 0 1px 2px 0 rgba(2, 44, 34, 0.6)`): Subtle anchor beneath primary Phosphor Emerald buttons.
- **Studio Floating Node** (`box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.4)`): Lifts draggable DAG nodes above the dot matrix.
- **Active Selection Ring** (`box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.3)`): Selected Studio DAG node halo.
- **Live Execution Halo** (`box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.3), 0 10px 15px -3px rgba(234, 179, 8, 0.1)`): Highlights an actively streaming node during a live DAG run.

### Named Rules
**The Flat-By-Default Rule.** Portal cards and panels remain completely flat at rest, separated strictly by luminance steps and `1px` `#1c2b22` wireframes. Shadows lift only floating Studio DAG nodes.

## Shapes

Tight, razor-sharp **TUI terminal geometry** using a compact five-step radius scale:

- **Sharp Insets (`2px` radius)**: Linear quota progress tracks/fills, inline code chips, prompt wells, SSE event log rows, and React Flow edge label tags.
- **Status Badges (`4px` radius)**: Crisp monospace bordered tags (`Badge`).
- **Interactive Controls (`6px` radius)**: Buttons, inputs, textareas, sidebar nav links, top tabs, icon chips, and nested quota/step tiles.
- **Primary Containers (`8px` radius)**: Portal cards, telemetry strip frame, provider selector tiles, and `StudioCustomNode` graph nodes.
- **Full Circle (`9999px` radius)**: Reserved strictly for `12px × 12px` React Flow node connection ports (`2px` `#060a08` cutout border).

## Components

Every component feels **crisp, tactile, and terminal-native**: monospace action labels, tight radii, recessed `#040705` input wells, and instant Phosphor/Teal/Amber/Red state feedback.

### Buttons
- **Shape:** Sharp control corners (`6px` radius), `JetBrains Mono`, `inline-flex`, `8px` gap, `transition-colors`, `focus-visible` `2px` Phosphor ring offset against `#060a08`.
- **Primary:** Phosphor Emerald (`#22c55e`) fill, Terminal Ink (`#041108`) semibold text; Bright Phosphor (`#4ade80`) hover, Deep Phosphor (`#16a34a`) active.
- **Secondary:** Elevated Terminal (`#142019`) fill, `1px` `#1c2b22` border, Mint-White text; shifts to `#2a4033` hover.
- **Outline:** Transparent fill, `1px` `#2a4033` stroke; highlights border to Phosphor on hover. Includes a Teal Signal diagnostic variant for `Test Connection`.
- **Danger:** Fault Red (`#ef4444` / `red-600/90`) fill, white text; `red-500` hover.
- **Ghost:** Transparent fill, Soft Phosphor text; fills with `#142019` on hover.

### Chips
- **Style:** Monospace bordered tags (`4px` radius, `1px` border, `2px 8px` padding, `12px` medium text) using `10%` tinted fills and `35%` borders across `default`, `success`, `warning`, `danger`, and `info` (Teal Signal) variants.

### Cards / Containers
- **Corner Style:** Sharp container corners (`8px` radius).
- **Background & Border:** Solid CRT Console Surface (`#0d1410`) with `1px` Terminal Gridline (`#1c2b22`) border, shifting to `35%` semantic tint when indicating connection state or alerts.
- **Shadow Strategy:** Completely flat at rest.

### Inputs / Fields
- **Style:** Recessed Deep CRT Well (`#040705`), `1px` Tactile Wireframe (`#2a4033`), `6px` radius, `8px 12px` padding, Phosphor White text, Muted Phosphor (`#7f9f8b`) placeholder.
- **Focus:** `1px` Phosphor Emerald (`#22c55e`) border and ring.

### Navigation
- **Portal Sidebar:** Fixed `256px` Deep CRT Well (`#040705`) on desktop; compact top bar + slide-over drawer on mobile/tablet. Active route highlights with `12%` Phosphor Emerald fill, `35%` emerald border, Bright Phosphor text, and a right-aligned terminal chevron (`>`).

### Signature Component: Studio Custom DAG Node
`256px`-wide floating node (`8px` radius, `#0d1410` surface, `shadow-lg shadow-black/50`, `14px` padding) with type-coded `28px` icon chips (`Trigger` emerald, `Agent` teal, `Condition` yellow, `Output` violet), circular `12px` handles (`#4ade80` target / `#2dd4bf` source), recessed `#040705` prompt well, and atomic SSE telemetry footer.

### Signature Component: Model Quota Meter Tile
Nested `#040705` tile (`6px` radius, `14px` padding) featuring monospace model ID, threshold status badge, sharp `2px`-radius progress meter (`#22c55e` healthy, `#facc15` ≤25%, `#ef4444` exhausted), and tabular reset countdown.

## Do's and Don'ts

### Do:
- **Do** ground all views on the Phosphor CRT dark ramp (`#040705` recessed wells -> `#060a08` canvas -> `#0d1410` console surfaces -> `#1c2b22`/`#2a4033` `1px` borders).
- **Do** pair Phosphor Emerald (`#22c55e`) primary button fills with Terminal Ink (`#041108`) text for high contrast.
- **Do** use `JetBrains Mono` with `tabular-nums` for headings, controls, badges, KPIs, endpoints, model IDs, prompts, JSON, and SSE telemetry, and keep `IBM Plex Sans` for explanatory prose.
- **Do** keep cards flat at rest with sharp `6px–8px` terminal radii and reserve shadows/halos for floating Studio DAG nodes and active execution states.
- **Do** maintain ≥ 4.5:1 contrast for all readable text (`#7f9f8b` minimum on dark terminal grounds) and never use sub-12px font sizes.

### Don't:
- **Don't** add CRT scanline overlays, heavy neon box-shadow blooms, or saturated rainbow gradients that hurt reading clarity.
- **Don't** put white text on bright `#22c55e` / `#4ade80` emerald buttons.
- **Don't** place kicker/eyebrow badges above page headings; keep the `<h1>` first with status badges inline beside it.
- **Don't** revert to puffy `12px–16px` consumer card radii or full-pill buttons/progress bars—keep geometry sharp and terminal-native.
- **Don't** leave unstyled browser/library defaults (white React Flow edge labels, light scrollbars, default blue focus outlines) anywhere in the dark console.
