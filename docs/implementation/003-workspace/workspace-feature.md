# Implementation Plan: Workspace Session Management (Frontend Scope)

> **Repository**: `agent-workflow-portal` (Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, TanStack Query v5)  
> **Feature ID**: `003-workspace`  
> **Companion Backend Plan**: `agent-workflow-orchestrator/docs/implementation/003-workspace/workspace-feature.md`  
> **Status**: Planned

---

## 1. Goal & User Experience

Add a dedicated **"Workspace"** navigation tab in the portal sidebar where users can:
1. **Add Workspaces**: Add any local folder as a workspace. The workspace's display name automatically defaults to the folder name (e.g., `/Users/tuhngo/agent-workflow-orchestrator` -> `agent-workflow-orchestrator`).
2. **Manage Workspaces**: View all added workspaces in a master list (with folder path, status badge, session count, and last activity timestamp), rename/edit notes, or remove a workspace registration.
3. **Inspect Workspace Sessions**: Select any workspace to list all AI agent sessions belonging to that folder, complete with session title/prompt preview, model badge, timestamps, turn/step count, token usage (`Token In`, `Cached Token`, `Token Out`, `Cache Hit %`), search/filter, and manual refresh.

---

## 2. UI / UX Architecture

### 2.1 Navigation Integration
- Add a new item to `navItems` in `src/shared/components/portal-sidebar.tsx`:
  - **Label**: `"Workspace"`
  - **Route**: `"/workspaces"`
  - **Icon**: `FolderKanban` (or `FolderGit2` from `lucide-react`)
  - **Position**: Placed prominently in primary navigation (e.g., right after `"Overview"` or `"Execution Runs"`).

### 2.2 Workspace Page Layout (`/workspaces`)
Adopt a responsive **Split Master-Detail Layout** matching the portal's terminal aesthetic (`bg-term-void`, `bg-term-surface`, `border-term-border`, `text-phosphor-bright`, `font-mono`):

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Header: "Workspaces" + subtitle + [+ Add Workspace] button                   │
├──────────────────────────────┬───────────────────────────────────────────────┤
│ LEFT PANEL (Workspace List)  │ RIGHT PANEL (Selected Workspace Sessions)     │
│ ~320px on desktop            │ flex-1                                        │
│                              │                                               │
│ [Search workspaces...]       │ Workspace Header:                             │
│                              │   📁 agent-workflow-orchestrator  [Refresh]   │
│ ● agent-workflow-orchestrator│   /Users/.../agent-workflow-orchestrator      │
│   12 sessions · 2m ago       │   KPI Strip: Sessions | Total Tokens | Cache% │
│                              │                                               │
│ ○ agent-workflow-portal      │ [Search sessions by title / model / ID...]    │
│   8 sessions · 1h ago        │                                               │
│                              │ ┌───────────────────────────────────────────┐ │
│                              │ │ Session Row / Card                        │ │
│                              │ │ Title / First Prompt Preview              │ │
│                              │ │ [Model] [Source] · Steps · Tokens · Hit%  │ │
│                              │ │ Started / Updated timestamp               │ │
│                              │ └───────────────────────────────────────────┘ │
└──────────────────────────────┴───────────────────────────────────────────────┘
```

### 2.3 Add Workspace Modal (Two Seamless Ways to Pick a Folder)
Because web browsers sandbox `<input type="file" webkitdirectory>` and hide the absolute OS path, the **Add Workspace Modal** provides:
1. **Interactive Local Folder Browser** (powered by `GET /api/v1/workspaces/browse?path=...`):
   - Displays current path breadcrumbs, "Up to Parent" button, and clickable subdirectory list.
   - Clicking **"Select This Folder"** fills `folderPath` and auto-populates `name` with the folder's basename.
2. **Direct Path Input**:
   - Users can also paste an absolute folder path directly into the `Folder Path` input.
   - As `folderPath` changes, `Display Name` automatically derives the last path segment (unless the user manually edited the display name field).

---

## 3. Step-by-Step Implementation Plan

### Step 1: Shared API TypeScript Contracts
**Files to modify:**
- `src/shared/api/schema.d.ts`

**Implementation details:**
Add TypeScript interfaces matching the backend OpenAPI v1 contract (can also be synced via `npm run api:gen-types` once backend is running):
- `WorkspaceDto`:
  ```ts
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
  ```
- `CreateWorkspaceRequest`: `{ folderPath: string; name?: string | null; description?: string | null }`
- `UpdateWorkspaceRequest`: `{ name: string; description?: string | null }`
- `WorkspaceSessionDto`:
  ```ts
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
  ```
- `WorkspaceSessionsSummaryDto`:
  ```ts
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
  ```
- `LocalDirectoryEntryDto` and `LocalDirectoryBrowseResultDto` for the folder picker.

---

### Step 2: TanStack Query API Layer (`features/workspaces/api`)
**Files to create:**
- `src/features/workspaces/api/workspace-queries.ts`

**Implementation details:**
Follow the exact conventions in `src/features/agent-config/api/agent-config-queries.ts`:
1. Define query key factory `workspaceKeys`:
   ```ts
   export const workspaceKeys = {
     all: ["workspaces"] as const,
     list: () => [...workspaceKeys.all, "list"] as const,
     detail: (id: string) => [...workspaceKeys.all, "detail", id] as const,
     sessions: (id: string, search?: string) =>
       [...workspaceKeys.all, "sessions", id, search ?? ""] as const,
     browse: (path?: string) =>
       [...workspaceKeys.all, "browse", path ?? ""] as const,
   };
   ```
2. Implement hooks:
   - `useWorkspacesQuery()` -> `GET /api/v1/workspaces`
   - `useWorkspaceSessionsQuery(workspaceId: string | null, options?: { search?: string; enabled?: boolean })` -> `GET /api/v1/workspaces/${workspaceId}/sessions`
   - `useRefreshWorkspaceSessionsMutation(workspaceId: string)` -> `GET /api/v1/workspaces/${workspaceId}/sessions?forceRefresh=true` (updates query cache on success + invalidates `workspaceKeys.list()`)
   - `useCreateWorkspaceMutation()` -> `POST /api/v1/workspaces` (invalidates `workspaceKeys.list()`)
   - `useUpdateWorkspaceMutation()` -> `PUT /api/v1/workspaces/${id}` (invalidates `workspaceKeys.all`)
   - `useDeleteWorkspaceMutation()` -> `DELETE /api/v1/workspaces/${id}` (invalidates `workspaceKeys.list()`)
   - `useBrowseLocalDirectoriesQuery(path?: string, enabled = true)` -> `GET /api/v1/workspaces/browse?path=...`

---

### Step 3: Navbar Tab Registration
**Files to modify:**
- `src/shared/components/portal-sidebar.tsx`

**Implementation details:**
1. Import `FolderKanban` from `lucide-react`.
2. Add the new tab entry to `navItems`:
   ```ts
   {
     label: "Workspace",
     href: "/workspaces",
     icon: FolderKanban,
   },
   ```
3. Verify active-state highlighting (`pathname.startsWith(item.href)`), collapsed sidebar tooltip (`title={collapsed ? item.label : undefined}`), and mobile drawer close behavior all work out of the box.

---

### Step 4: Feature Components (`features/workspaces/components`)
**Files to create:**
1. `src/features/workspaces/components/add-workspace-modal.tsx`
   - Modal dialog (`role="dialog"`, `aria-modal="true"`, Escape to close).
   - **Folder Path Input** with automatic folder-name derivation helper (`extractFolderName(path)` handling both `/` and `\`).
   - **Built-in Folder Browser Panel** (toggleable or embedded):
     - Calls `useBrowseLocalDirectoriesQuery(browsePath, isOpen)`.
     - Shows current path, "Up" button (`parentPath`), and scrollable list of subdirectories.
     - Clicking a directory navigates into it; clicking **"Use Current Folder"** populates `folderPath` and auto-fills `Display Name` with `folderName`.
   - **Display Name Input**: Pre-filled with folder name (editable if user wants a custom alias; resets to auto-derived name if cleared).
   - **Optional Description Input**.
   - **Validation & Error Display**: Uses `react-hook-form` + `zod` (or controlled form with `ApiClientError` banner for `409 Conflict` duplicate folder / `400 Validation` missing folder).
   - On submit success: closes modal and notifies parent to auto-select the newly created workspace.

2. `src/features/workspaces/components/workspace-list-panel.tsx`
   - Displays all workspaces returned by `useWorkspacesQuery()`.
   - Search filter input (filters by `name` or `folderPath`).
   - Each workspace item displays:
     - Folder icon + `workspace.name` (bold `font-mono`)
     - Truncated `workspace.folderPath` (full path in `title` tooltip)
     - Session count badge (`{workspace.sessionCount} sessions`)
     - Warning indicator if `!workspace.folderExists`
     - Subtle delete action button (with inline confirmation or confirm dialog so accidental clicks don't remove a workspace).
   - Active selection styling (`border-emerald-500/40 bg-emerald-500/12 text-phosphor-bright`).
   - Empty state with prominent **"+ Add Workspace"** CTA when no workspaces exist yet.

3. `src/features/workspaces/components/workspace-sessions-panel.tsx`
   - Renders when a workspace is selected (or shows a clean prompt to select/add a workspace when none is selected).
   - **Workspace Header Card**:
     - Workspace display name, full folder path (with copy-to-clipboard button), folder status badge.
     - **"Refresh Sessions"** button triggering `useRefreshWorkspaceSessionsMutation`.
     - Compact summary KPIs: `Total Sessions`, `Total Tokens`, `Last Activity`.
   - **Session Search Bar**:
     - Filter sessions by title, session ID, model, or source (`Antigravity IDE` / `Antigravity CLI`).
   - **Sessions List / Table**:
     - Columns / fields per session (reusing visual language from `AccountTokenUsageOverviewCard`):
       - **Session Title & Short ID** (`title` + monospace `sessionId.slice(0, 8)...` with full ID tooltip & copy button)
       - **Source & Model** (`sourceBrain`, `model`)
       - **Turns / Steps** (`userTurnsCount` turns · `llmStepsCount` steps)
       - **Tokens** (`Token In`, `Cached Token`, `Token Out`, `Cache Hit %` badge)
       - **Updated At** (relative/formatted timestamp)
     - **Expandable Session Row / Detail Drawer** (click a session row to expand):
       - Full `sessionId`, `startedAtUtc`, `updatedAtUtc`, `currentContextWindowTokens`, `peakContextWindowTokens`, and `matchedPaths` list showing which files in the workspace linked this session.
   - Loading skeleton, error state with Retry button, and empty state ("No sessions found for this folder yet").

4. `src/features/workspaces/components/workspaces-management-view.tsx`
   - Top-level client container orchestrating:
     - `selectedWorkspaceId` state (synced with URL query param `?workspace=<id>` so browser refresh/back preserves selection, defaulting to the first workspace in the list).
     - `isAddModalOpen` state.
     - Responsive 2-column grid (`grid-cols-1 lg:grid-cols-[340px_1fr] gap-5`).
     - Renders `WorkspaceListPanel`, `WorkspaceSessionsPanel`, and `AddWorkspaceModal`.

---

### Step 5: App Router Page (`src/app/(portal)/workspaces/page.tsx`)
**Files to create:**
- `src/app/(portal)/workspaces/page.tsx`

**Implementation details:**
- Export Next.js `metadata = { title: "Workspace | Agent Workflow Orchestrator" }`.
- Render `<WorkspacesManagementView />` inside `<Suspense>` (if using `useSearchParams` for `?workspace=`).

---

### Step 6: Verification & Quality Checks
1. **Typecheck & Lint**:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
2. **End-to-End Manual Verification** (with backend running on `http://localhost:5080` and frontend on `http://localhost:3000`):
   - Click **"Workspace"** tab in sidebar -> navigates to `/workspaces` and highlights active nav item.
   - Click **"+ Add Workspace"** -> browse to a local folder (e.g., `/Users/tuhngo/agent-workflow-orchestrator`) -> verify Display Name auto-fills as `agent-workflow-orchestrator`.
   - Submit -> verify workspace appears in left list and auto-selects.
   - Verify right panel lists all Antigravity sessions belonging to that folder with accurate title, model, turns/steps, and token counts.
   - Test searching sessions, refreshing sessions (`forceRefresh=true`), expanding a session to view `matchedPaths`, adding a duplicate folder (shows conflict error), and removing a workspace.
   - Refresh the browser page -> verify workspaces persist from backend JSON storage.
   - Verify responsive behavior on mobile viewport (stacked layout + mobile sidebar drawer).
