# Tech Stack, Modern Architecture & Scaffolding Plan — Agent Workflow Portal (Frontend)

> **Project**: `agent-workflow-portal`  
> **Role**: Visual Agent Workflow Builder, Monitoring Dashboard & Management Portal  
> **Target Framework**: **Next.js (Latest App Router - Next.js 15/16)** + **React 19** + **TypeScript 5.x**  
> **Backend Integration**: RESTful API (OpenAPI 3.1 Type-Safe Client) + Server-Sent Events (SSE) connecting to `.NET Agent Workflow Orchestrator`  
> **Authentication**: None in Phase 001 (Architected with clean API Client Interceptor & Route Group seams for Phase 002+ Auth)

---

## 1. Tổng Quan Nghiên Cứu (Official Documentation & Community Consensus)

### 1.1. Khuyến nghị chính thức từ Vercel & Next.js (`nextjs.org` & `vercel.com`)
Dựa trên tài liệu chính thức của đội ngũ phát triển Next.js tại Vercel:
1. **App Router & React Server Components (RSC) First**:
   - Mặc định mọi page và layout trong `src/app/` là **Server Components**. Server Components giúp render khung giao diện nhanh, giảm kích thước JavaScript bundle gửi xuống trình duyệt, và loại bỏ hiện tượng *Client-side Request Waterfalls* bằng cách fetch dữ liệu song song ngay trên server.
2. **Đẩy ranh giới Client (`"use client"`) xuống các nút lá (Leaf Nodes)**:
   - Không đánh dấu `"use client"` ở cấp độ toàn bộ `page.tsx` hoặc `layout.tsx`. Chỉ sử dụng `"use client"` cho những khối giao diện thực sự cần tương tác trình duyệt, quản lý state cục bộ, hoặc lắng nghe sự kiện thời gian thực (ví dụ: khung vẽ **Workflow Canvas**, thanh **Node Inspector Panel**, hoặc bảng **Live Execution Console**).
3. **Route Groups & Thin Routing Layer**:
   - Sử dụng **Route Groups** như `(portal)` hoặc `(Studio)` để chia sẻ Layout mà không làm ảnh hưởng đến cấu trúc URL.
   - Giữ thư mục `src/app/` mỏng nhất có thể (chỉ đảm nhận nhiệm vụ định tuyến, khai báo Metadata, `loading.tsx` Suspense boundaries và `error.tsx` Error boundaries).
4. **Dynamic Imports & Bundle Optimization cho AI Dashboards**:
   - Các thư viện đồ họa nặng như **React Flow (`@xyflow/react`)** hoặc trình sửa code/prompt phải được cô lập vào các client features và nạp tối ưu để không làm chậm tốc độ tải trang ban đầu (First Contentful Paint / LCP).

### 1.2. Góc nhìn & Best Practices từ Cộng đồng Chuyên gia (Frontend Architects)
Tổng hợp từ các kiến trúc sư và tác giả uy tín trong hệ sinh thái React / Next.js:
1. **Alan Alickovic (`Bulletproof React`)**:
   - Đề xuất kiến trúc **Feature-Based Modular Architecture**: Thay vì gom toàn bộ code vào các thư mục kỹ thuật khổng lồ (`components/`, `hooks/`, `services/`) khiến dự án rối loạn khi phình to, hãy chia ứng dụng thành các **Feature Modules** độc lập (`features/agents`, `features/workflow-canvas`, `features/executions`).
   - Áp dụng **Unidirectional Codebase Flow**: Code chỉ được phép import theo một chiều từ tầng dùng chung lên tầng tính năng và cuối cùng là tầng ứng dụng (`shared/components & lib` $\rightarrow$ `features` $\rightarrow$ `app`). Các features khác nhau không được import chéo vào nội bộ của nhau mà phải giao tiếp ở tầng композиция (Page/App layer) hoặc qua Public API (`index.ts`).
2. **Feature-Sliced Design (FSD - `feature-sliced.design`) cho Next.js App Router**:
   - Giải quyết bài toán kết hợp Next.js App Router với kiến trúc phân lớp: xem `src/app/` đơn thuần là tầng Routing adapter, trong khi toàn bộ nghiệp vụ, thực thể (`entities`), tính năng tương tác (`features`) và khối giao diện phức hợp (`widgets`) nằm tách biệt bên ngoài.
   - Cảnh báo quan trọng về **Barrel Files (`index.ts`) trong môi trường RSC**: Tuyệt đối không export chung Server Code và Client Components (`"use client"`) trong cùng một file `index.ts` để tránh lỗi bundler kéo nhầm module.
3. **Dominik Dorfmeister - TkDodo** (*Maintainer của TanStack Query*):
   - Phân tách triệt để **Server State** (dữ liệu từ Backend REST API như danh sách Agents, lịch sử Workflow Runs - do **TanStack Query v5** quản lý caching, invalidation, optimistic updates) và **Client UI State** (trạng thái kéo thả node trên canvas, trạng thái đóng/mở panel, node đang được chọn - do **Zustand v5** quản lý).
   - Sử dụng **Query Key Factories** để tổ chức và invalidate cache một cách có hệ thống, tránh hardcode chuỗi query keys rải rác.
4. **Lee Robinson & Theo Browne** (*Next.js & Type-Safe Fullstack Advocates*):
   - Khi Next.js giao tiếp với một Backend độc lập như **.NET Web API**, giải pháp tốt nhất để đạt **End-to-End Type Safety** không phải là viết tay các interface TypeScript dễ lệch với C# DTOs, mà là sử dụng **OpenAPI Codegen (`openapi-typescript` + `openapi-fetch`)** để tự động sinh kiểu dữ liệu trực tiếp từ file `/openapi/v1.json` của Backend .NET.

---

## 2. Quyết Định Kiến Trúc Cho Agent Workflow Portal

Ứng dụng **Agent Workflow Portal** không phải là một trang web nội dung tĩnh mà là một **Rich Interactive Application** gồm hai chế độ hoạt động chính:
1. **Management & Observability Mode**: Quản lý danh mục Agents, danh sách Workflows, thống kê lượt chạy, cấu hình hệ thống (rất phù hợp với Server Components + TanStack Query).
2. **Visual Workflow Studio & Live Execution Mode**: Thiết kế sơ đồ DAG kéo-thả nhiều Agent nodes, nối dây điều hướng (Edges), cấu hình Prompt/Tools trên từng node, và theo dõi trực tiếp luồng dữ liệu chạy qua từng node theo thời gian thực qua SSE (đòi hỏi quản lý Client State hiệu năng cao, tránh re-render toàn bộ Canvas).

### Kiến trúc lựa chọn: **Pragmatic Feature-Sliced / Bulletproof Architecture cho Next.js App Router**

```mermaid
flowchart TD
    subgraph NextApp["🧭 Routing & Composition Layer (src/app)"]
        RootLayout["Root Layout & Global Providers"]
        DashboardRoutes["(portal) Route Group<br/>/dashboard, /agents, /workflows, /executions"]
        StudioRoutes["(studio) Route Group<br/>/workflows/[id]/studio (Full-screen Visual Builder)"]
    end

    subgraph FeatureLayer["🧩 Feature Slices Layer (src/features)"]
        AgentsFeature["features/agents<br/>(Agent CRUD, Prompt Editor, Tool Selector)"]
        WorkflowsFeature["features/workflows<br/>(Workflow Metadata, Templates, List)"]
        CanvasFeature["features/workflow-studio<br/>(React Flow DAG Canvas, Custom Nodes, Zustand Store)"]
        ExecutionsFeature["features/executions<br/>(Run Trigger, SSE Live Telemetry Stream, Step Inspector)"]
    end

    subgraph SharedLayer["🧱 Shared Infrastructure & UI Layer (src/shared)"]
        ApiClient["shared/api<br/>(OpenAPI Type-Safe REST Client, SSE Manager, Auth Seam)"]
        DesignSystem["shared/ui<br/>(Shadcn UI / Radix Primitives, Tailwind CSS v4)"]
        UtilsAndConfig["shared/lib & shared/config<br/>(Env validation with Zod, QueryClient, Formatters)"]
    end

    DashboardRoutes --> AgentsFeature
    DashboardRoutes --> WorkflowsFeature
    DashboardRoutes --> ExecutionsFeature
    StudioRoutes --> CanvasFeature
    StudioRoutes --> ExecutionsFeature

    AgentsFeature --> SharedLayer
    WorkflowsFeature --> SharedLayer
    CanvasFeature --> SharedLayer
    ExecutionsFeature --> SharedLayer
```

### Quy tắc Kiến trúc Cốt lõi (Architectural Guardrails):
1. **Quy tắc phụ thuộc một chiều (Unidirectional Dependency Rule)**:
   - `src/app` $\rightarrow$ `src/features` $\rightarrow$ `src/shared`.
   - `src/shared` hoàn toàn độc lập với nghiệp vụ, không bao giờ import từ `features` hay `app`.
   - Các slice trong `src/features` ưu tiên độc lập với nhau; nếu cần chia sẻ kiểu dữ liệu thực thể cơ bản (như `AgentSummary` hoặc `WorkflowStatus`), các kiểu này được trích xuất từ schema OpenAPI chung tại `src/shared/api/schema.d.ts`.
2. **Phân tách rõ 3 loại State**:
   - **Remote Server State**: Dùng **TanStack Query v5** kết hợp với OpenAPI REST Client.
   - **High-Frequency Canvas / Studio State**: Dùng **Zustand v5** (với selector tối ưu) kết hợp `@xyflow/react` để việc kéo thả một node ở60fps không kích hoạt re-render các bảng điều khiển xung quanh.
   - **URL & Filter State**: Dùng URL Search Params (`useSearchParams` / `nuqs`) cho bộ lọc, tìm kiếm, phân trang và tab đang mở để người dùng có thể bookmark hoặc chia sẻ link trực tiếp.

---

## 3. Chi Tiết Tech Stack (Frontend)

| Thành phần | Công nghệ / Thư viện lựa chọn | Lý do lựa chọn trong ngữ cảnh Agent Workflow Portal |
| :--- | :--- | :--- |
| **Core Framework** | **Next.js (Latest 15/16 - App Router)** + **React 19** | Tận dụng Server Components, Streaming Suspense, Nested Layouts cho các vùng Dashboard và Studio khác nhau. |
| **Language & Validation** | **TypeScript 5.x (Strict Mode)** + **Zod** | Đảm bảo an toàn kiểu tuyệt đối và kiểm tra dữ liệu runtime cho cả biến môi trường (`env.ts`), Form inputs và cấu hình Node trên đồ thị. |
| **Visual Workflow Engine** | **React Flow (`@xyflow/react` v12+)** + **Dagre / Elkjs** | Tiêu chuẩn công nghiệp cho giao diện kéo-thả Node-based AI Workflow (được dùng bởi Langflow, Flowise, n8n). Hỗ trợ Custom Nodes, Custom Edges, MiniMap, Controls và tự động sắp xếp bố cục đồ thị (auto-layout). |
| **REST API & Type Gen** | **`openapi-fetch`** + **`openapi-typescript`** | Nhẹ (chỉ ~6KB, dựa trên Web `fetch` chuẩn), tự động đồng bộ TypeScript types từ endpoint `/openapi/v1.json` của .NET Backend, loại bỏ hoàn toàn lỗi sai lệch DTO giữa Frontend và Backend. |
| **Server State Management** | **TanStack Query v5 (`@tanstack/react-query`)** | Quản lý vòng đời gọi REST API, caching, background refetching, optimistic updates khi lưu đồ thị Workflow và quản lý trạng thái mutation. |
| **Client & Canvas State** | **Zustand v5** | Quản lý trạng thái đồ thị trên Workflow Studio (`nodes`, `edges`, `selectedNodeId`, `liveNodeStates` khi đang stream SSE) với cú pháp gọn nhẹ, không cần bọc Context Provider phức tạp. |
| **Styling & UI Primitives** | **Tailwind CSS v4** + **shadcn/ui** (Radix UI) + **Lucide Icons** | Cung cấp hệ thống Design System hiện đại, hỗ trợ Dark/Light mode mượt mà, dễ tùy biến cho các bảng Inspector phức tạp của AI Agent. |
| **Forms Management** | **React Hook Form** + **`@hookform/resolvers/zod`** | Xử lý các biểu mẫu cấu hình Agent (System Prompt, Temperature, Model Provider, JSON Schema Output) với hiệu năng cao và kiểm lỗi tức thì. |
| **Real-time Telemetry** | **Native `EventSource` / `@microsoft/fetch-event-source`** | Kết nối trực tiếp tới endpoint SSE `/api/v1/runs/{runId}/stream` của .NET Backend để nhận sự kiện thực thi từng bước của Agent và cập nhật màu sắc/output của từng node theo thời gian thực. |

---

## 4. Danh Mục Các Design Patterns Áp Dụng (Frontend)

### 4.1. OpenAPI Contract-First / Type-Safe API Client Pattern
Thay vì gọi `fetch('/api/...')` thủ công ở khắp các components:
- Xây dựng một tầng **`ApiClient`** tập trung tại `src/shared/api/client.ts`.
- Mọi request đi qua chuỗi **Middleware / Interceptors** thống nhất:
  - **Base URL Resolution**: Tự động đọc `NEXT_PUBLIC_API_BASE_URL` (được kiểm tra hợp lệ qua Zod lúc khởi động).
  - **ProblemDetails Error Normalizer**: Tự động bắt các phản hồi lỗi chuẩn **RFC 9457 (`ProblemDetails`)** từ .NET Backend (`{ title, status, detail, errors }`) và chuẩn hóa thành đối tượng `ApiError` có cấu trúc rõ ràng để hiển thị lên Toast hoặc gắn lỗi trực tiếp vào trường Form tương ứng.
  - **Auth Seam Interceptor (Chuẩn bị cho Phase 002+)**: Đặt sẵn một `authMiddleware` trống trong pipeline của `apiClient`. Hiện tại không đính kèm header xác thực, nhưng khi triển khai Authentication sau này, chỉ cần inject Bearer Token vào duy nhất interceptor này mà không phải sửa bất kỳ lời gọi API nào trong toàn bộ các Features.

### 4.2. Query Key Factory & Custom Query/Mutation Hooks Pattern
Theo khuyến nghị của TkDodo, mỗi Feature Slice quản lý một **Query Key Factory** riêng:
```typescript
// src/features/workflows/api/workflow-queries.ts
export const workflowKeys = {
  all: ['workflows'] as const,
  lists: () => [...workflowKeys.all, 'list'] as const,
  list: (filters: WorkflowFilterParams) => [...workflowKeys.lists(), filters] as const,
  details: () => [...workflowKeys.all, 'detail'] as const,
  detail: (id: string) => [...workflowKeys.details(), id] as const,
};
```
Các UI Components không gọi trực tiếp `apiClient.GET(...)` mà chỉ sử dụng các custom hooks ngữ nghĩa như `useWorkflowsList()`, `useWorkflowDetail(id)`, `useSaveWorkflowGraphMutation()`.

### 4.3. Isolated Canvas Store & Atomic Node Updates Pattern (Cho React Flow)
Khi thiết kế hoặc chạy một Workflow có hàng chục Agent Nodes:
- Nếu lưu toàn bộ trạng thái chạy của từng node chung vào một React Context cấp cao, mỗi token do LLM stream về sẽ làm re-render toàn bộ màn hình Studio.
- **Giải pháp**:
  - Sử dụng một **Zustand Store chuyên biệt (`useWorkflowStudioStore`)** tách làm 2 slice:
    1. `graphSlice`: Quản lý cấu trúc tĩnh của đồ thị (`nodes`, `edges`, `onNodesChange`, `onEdgesChange`, `isDirty`).
    2. `executionOverlaySlice`: Một `Record<NodeId, NodeLiveTelemetry>` lưu trạng thái thực thi thời gian thực (`idle` | `queued` | `running` | `completed` | `failed`, `streamingOutput`, `durationMs`).
  - Mỗi **Custom Node Component** (`AgentNode`, `ConditionNode`, `ToolNode`) chỉ subscribe đúng vào `nodeId` của chính nó thông qua selector:
    `const liveState = useWorkflowStudioStore(useCallback(s => s.nodeTelemetry[id], [id]))`.
  - Nhờ đó, khi Backend .NET gửi sự kiện SSE báo `Node_3` đang stream text, **chỉ duy nhất `Node_3` trên Canvas được re-render**.

### 4.4. Hybrid Server/Client Composition (Container-Island Pattern)
Tại mỗi trang trong `src/app/`:
- **`page.tsx` là Server Component**: Đảm nhận đọc `params` / `searchParams`, thiết lập SEO/Metadata, và render khung bố cục tĩnh (Page Header, Breadcrumbs, Skeleton Suspense).
- **Interactive Islands là Client Components**: Được nhúng vào bên trong `page.tsx` tại đúng vị trí cần tương tác.

---

## 5. Cấu Trúc Thư Mục Dự Án (Project Directory Structure)

```text
agent-workflow-portal/
├── public/                                   # Static assets (icons, logos)
├── src/
│   ├── app/                                  # 🧭 TẦNG ROUTING & LAYOUT (Next.js App Router - Giữ thật mỏng)
│   │   ├── globals.css                       # Tailwind CSS v4 & CSS Variables (Theme tokens)
│   │   ├── layout.tsx                        # Root HTML Layout + AppProviders (QueryClient, Theme, Toaster)
│   │   ├── not-found.tsx                     # Trang 404 toàn cục
│   │   ├── error.tsx                         # Error Boundary toàn cục
│   │   │
│   │   ├── (portal)/                         # Route Group cho giao diện Quản trị có Sidebar & Topbar
│   │   │   ├── layout.tsx                    # Portal Shell Layout (Sidebar điều hướng, Header, System Status)
│   │   │   ├── page.tsx                      # "/" -> Tổng quan hệ thống (Overview Dashboard)
│   │   │   ├── agents/
│   │   │   │   ├── page.tsx                  # "/agents" -> Danh mục & Quản lý Agents
│   │   │   │   └── [agentId]/
│   │   │   │       └── page.tsx              # "/agents/[agentId]" -> Chi tiết & Cấu hình Agent
│   │   │   ├── workflows/
│   │   │   │   └── page.tsx                  # "/workflows" -> Danh sách Workflows & Tạo mới
│   │   │   └── executions/
│   │   │       ├── page.tsx                  # "/executions" -> Lịch sử các lượt chạy (Workflow Runs)
│   │   │       └── [runId]/
│   │   │           └── page.tsx              # "/executions/[runId]" -> Chi tiết Trace & Logs của 1 lượt chạy
│   │   │
│   │   └── (studio)/                         # Route Group cho giao diện Toàn màn hình (Full-screen Canvas)
│   │       ├── layout.tsx                    # Studio Minimal Layout (Không có Sidebar lớn, tối ưu không gian vẽ)
│   │       └── workflows/
│   │           └── [workflowId]/
│   │               └── studio/
│   │                   └── page.tsx          # "/workflows/[workflowId]/studio" -> Visual DAG Builder & Live Runner
│   │
│   ├── features/                             # 🧩 TẦNG TÍNH NĂNG NGHIỆP VỤ (Feature Slices)
│   │   ├── agents/                           # Feature: Quản lý AI Agents
│   │   │   ├── api/                          # agentKeys, useAgentsQuery, useCreateAgentMutation...
│   │   │   ├── components/                   # AgentCard, AgentListTable, AgentFormDialog, PromptEditor
│   │   │   ├── model/                        # Zod schemas (agentFormSchema), types
│   │   │   └── index.ts                      # Public API của feature agents
│   │   │
│   │   ├── workflows/                        # Feature: Quản lý danh sách & metadata của Workflows
│   │   │   ├── api/                          # workflowKeys, useWorkflowsQuery, useCreateWorkflowMutation...
│   │   │   ├── components/                   # WorkflowCard, CreateWorkflowDialog, WorkflowStatusBadge
│   │   │   ├── model/                        # workflowMetadataSchema, types
│   │   │   └── index.ts
│   │   │
│   │   ├── workflow-studio/                  # Feature: Bàn thiết kế đồ thị trực quan (React Flow)
│   │   │   ├── api/                          # useSaveWorkflowGraphMutation, useValidateGraphMutation
│   │   │   ├── components/
│   │   │   │   ├── canvas/                   # WorkflowCanvas.tsx ('use client'), CanvasToolbar, NodePalette
│   │   │   │   ├── nodes/                    # AgentNode.tsx, ConditionNode.tsx, TriggerNode.tsx, OutputNode.tsx
│   │   │   │   ├── edges/                    # AnimatedDataEdge.tsx
│   │   │   │   └── inspector/                # NodeInspectorDrawer.tsx (Cấu hình chi tiết node đang chọn)
│   │   │   ├── store/                        # useWorkflowStudioStore.ts (Zustand: graph state + telemetry overlay)
│   │   │   ├── lib/                          # graph-serializer.ts (Chuyển đổi ReactFlow <-> .NET Graph DTO)
│   │   │   └── index.ts
│   │   │
│   │   └── executions/                       # Feature: Điều phối chạy thử & Giám sát thời gian thực (SSE)
│   │       ├── api/                          # executionKeys, useStartRunMutation, useRunDetailsQuery
│   │       ├── hooks/                        # useExecutionSseStream.ts (Kết nối SSE tới .NET Backend)
│   │       ├── components/                   # RunTriggerModal, LiveExecutionConsole, StepTimelineView
│   │       ├── model/                        # execution-events.ts (Kiểu sự kiện SSE: node.started, node.delta...)
│   │       └── index.ts
│   │
│   └── shared/                               # 🧱 TẦNG HẠ TẦNG & GIAO DIỆN DÙNG CHUNG (Zero business logic)
│       ├── api/
│       │   ├── client.ts                     # Cấu hình Fetch/OpenAPI client tập trung
│       │   ├── interceptors.ts               # Error normalizer (RFC 9457 ProblemDetails) + Auth Seam
│       │   ├── endpoints.ts                  # Hằng số đường dẫn REST API (/api/v1/...)
│       │   └── schema.d.ts                   # Kiểu dữ liệu TypeScript sinh từ OpenAPI v3.1 của .NET Backend
│       ├── config/
│       │   └── env.ts                        # Kiểm tra biến môi trường (NEXT_PUBLIC_API_BASE_URL) bằng Zod
│       ├── providers/
│       │   ├── app-providers.tsx             # Hợp nhất QueryClientProvider, ThemeProvider, TooltipProvider
│       │   └── query-client.ts               # Cấu hình TanStack QueryClient mặc định
│       ├── ui/                               # Hệ thống Base UI Components (shadcn/ui: Button, Dialog, Sheet, Badge...)
│       ├── components/                       # Layout shells dùng chung (PortalSidebar, TopHeader, EmptyState, ErrorAlert)
│       └── lib/                              # Các hàm tiện ích thuần túy (cn(), formatDuration(), formatDate())
│
├── .env.example                              # Mẫu cấu hình biến môi trường (NEXT_PUBLIC_API_BASE_URL=http://localhost:5000)
├── eslint.config.mjs                         # Cấu hình ESLint (kèm quy tắc kiểm soát kiến trúc import một chiều)
├── next.config.ts                            # Cấu hình Next.js
├── postcss.config.mjs                        # Cấu hình Tailwind CSS v4
├── tsconfig.json                             # Cấu hình TypeScript Strict Mode & Path Aliases (@/* -> ./src/*)
└── package.json                              # Khai báo dependencies và scripts (dev, build, lint, api:gen-types)
```

---

## 6. Cơ Chế Giao Tiếp RESTful API & Real-Time SSE Với .NET Backend

### 6.1. Luồng đồng bộ dữ liệu RESTful (Request / Response)
1. **Cấu hình kết nối**:
   - Biến môi trường `NEXT_PUBLIC_API_BASE_URL` trỏ trực tiếp tới địa chỉ của `Orchestrator.Api` (hoặc thông qua biến môi trường do `.NET Aspire AppHost` tự động cấp phát khi chạy chung).
2. **Xử lý lỗi chuẩn hóa (`ProblemDetails` Mapping)**:
   - Khi Backend .NET trả về lỗi `400 Bad Request` hoặc `422 Unprocessable Entity` theo chuẩn RFC 9457:
     ```json
     {
       "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
       "title": "One or more validation errors occurred.",
       "status": 400,
       "detail": "Workflow graph contains a cycle between Node A and Node B.",
       "errors": {
         "Graph.Edges": ["Cyclic dependency detected."]
       }
     }
     ```
   - `ApiErrorInterceptor` ở `src/shared/api/interceptors.ts` tự động bóc tách `title`, `detail` và `errors` để UI hiển thị thông báo rõ ràng hoặc đánh dấu đỏ ngay trên cạnh (edge) bị lỗi trên React Flow Canvas.

### 6.2. Luồng Giám sát Thực thi Thời gian thực (SSE Telemetry Flow)
```mermaid
sequenceDiagram
    participant User as Người dùng (Studio UI)
    participant Store as Zustand Studio Store
    participant Query as TanStack Mutation
    participant API as .NET Orchestrator API

    User->>Query: Nhấn "Run Workflow" (kèm Input JSON)
    Query->>API: POST /api/v1/workflows/{id}/runs
    API-->>Query: 202 Accepted { runId, streamUrl }
    Query->>Store: Đặt trạng thái Run = "Running", Reset Node Telemetry
    Store->>API: Mở kết nối EventSource GET /api/v1/runs/{runId}/stream
    loop Mỗi bước thực thi của Agent trong DAG
        API-->>Store: SSE Event: node.started { nodeId: "agent_1" }
        Store-->>User: Node "agent_1" chuyển viền xanh & hiệu ứng脉冲 (pulse)
        API-->>Store: SSE Event: node.delta { nodeId: "agent_1", chunk: "..." }
        Store-->>User: Cập nhật trực tiếp Output vào Live Execution Console
        API-->>Store: SSE Event: node.completed { nodeId: "agent_1", durationMs: 1240 }
        Store-->>User: Node "agent_1" hiển thị badge hoàn tất (1.24s)
    end
    API-->>Store: SSE Event: run.completed { status: "Succeeded" }
    Store->>API: Đóng EventSource & Invalidate TanStack Query (lịch sử Runs)
```

---

## 7. Kế Hoạch Thực Thi Scaffolding (Step-by-Step Implementation Plan)

Kế hoạch khởi tạo khung dự án (scaffolding) cho **Agent Workflow Portal** được chia thành **6 bước rõ ràng**:

### Bước 1: Khởi tạo Khung Dự án Next.js & Cấu hình Chuẩn (Foundation)
1. Khởi tạo dự án Next.js với TypeScript, Tailwind CSS, ESLint và thư mục `src/` tại `agent-workflow-portal`.
2. Cấu hình `tsconfig.json` bật chế độ kiểm tra nghiêm ngặt nhất (`strict: true`, `noUncheckedIndexedAccess: true`) và thiết lập path alias `@/*` trỏ vào `./src/*`.
3. Cài đặt bộ thư viện cốt lõi:
   - State & Data Fetching: `@tanstack/react-query`, `@tanstack/react-query-devtools`, `zustand`.
   - Visual Workflow Canvas: `@xyflow/react`.
   - Validation & Forms: `zod`, `react-hook-form`, `@hookform/resolvers`.
   - UI & Icons: `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`.
   - OpenAPI Tooling: `openapi-fetch`, `openapi-typescript` (devDependency) kèm script `"api:gen-types"` trong `package.json`.

### Bước 2: Xây dựng Tầng Hạ tầng Dùng chung (`src/shared/`)
1. Tạo `src/shared/config/env.ts`: Kiểm tra và cung cấp cấu hình `NEXT_PUBLIC_API_BASE_URL` an toàn với giá trị mặc định cho môi trường local dev.
2. Tạo `src/shared/api/client.ts` & `interceptors.ts`:
   - Cài đặt REST Client bọc `fetch` / `openapi-fetch` có tích hợp sẵn bộ chuyển đổi lỗi RFC 9457 `ProblemDetails` của .NET.
   - Đặt sẵn `authRequestInterceptor` (No-op trong Phase 001) làm điểm nối (seam) cho Authentication sau này.
3. Tạo `src/shared/providers/app-providers.tsx`: Cấu hình `QueryClientProvider` cho toàn ứng dụng.
4. Xây dựng các Base UI primitives (`Button`, `Card`, `Badge`, `Input`, `Sheet`, `Dialog`, `Skeleton`) và `PortalSidebar` / `TopHeader` trong `src/shared/ui/` và `src/shared/components/`.

### Bước 3: Xây dựng Các Feature Slices Quản trị (`features/agents` & `features/workflows`)
1. Tạo slice `src/features/agents/`:
   - Định nghĩa Zod schema & TypeScript models cho `Agent`.
   - Tạo `agentKeys` và các hooks TanStack Query (`useAgentsList`, `useCreateAgent`, `useUpdateAgent`).
   - Xây dựng `AgentCard`, `AgentListView` và `AgentFormDialog` để tạo/chỉnh sửa cấu hình LLM Agent.
2. Tạo slice `src/features/workflows/`:
   - Tạo `workflowKeys` và các hooks gọi REST API (`/api/v1/workflows`).
   - Xây dựng `WorkflowListView` và nút điều hướng trực tiếp sang giao diện **Visual Workflow Studio**.

### Bước 4: Xây dựng Feature Visual Workflow Studio (`features/workflow-studio`)
1. Tạo Zustand store `src/features/workflow-studio/store/useWorkflowStudioStore.ts` quản lý danh sách `nodes`, `edges`, `selectedNodeId`, và `nodeTelemetry`.
2. Xây dựng các Custom React Flow Nodes chuyên dụng cho bài toán Agent Orchestration:
   - `TriggerNode`: Điểm bắt đầu nhận Input payload.
   - `AgentNode`: Hiển thị tên Agent, Model badge, danh sách Tools gắn kèm và trạng thái chạy trực tiếp.
   - `ConditionNode`: Điểm rẽ nhánh luồng công việc theo điều kiện.
   - `OutputNode`: Điểm kết thúc tổng hợp kết quả.
3. Xây dựng `WorkflowCanvas.tsx` (`"use client"`), thanh công cụ `StudioToolbar.tsx` (Save Graph, Validate DAG, Run Workflow) và bảng `NodeInspectorPanel.tsx` để chỉnh sửa thuộc tính của node đang chọn.
4. Xây dựng bộ chuyển đổi `graph-serializer.ts` đồng bộ dữ liệu hai chiều giữa định dạng của `@xyflow/react` và DTO `WorkflowGraphDto` của .NET Backend.

### Bước 5: Xây dựng Feature Thực thi & Giám sát Thời gian thực (`features/executions`)
1. Tạo custom hook `useExecutionSseStream.ts` quản lý vòng đời kết nối `EventSource` tới `/api/v1/runs/{runId}/stream` của .NET Backend và tự động cập nhật `nodeTelemetry` trong `useWorkflowStudioStore`.
2. Xây dựng `LiveExecutionConsole.tsx` hiển thị log từng bước thực thi, lượng token tiêu thụ, thời gian phản hồi và dữ liệu đầu ra của từng Agent.

### Bước 6: Lắp ráp Tầng Routing (`src/app/`) & Kiểm chứng Build
1. Kết nối các Feature Slices vào hệ thống Route Groups:
   - `src/app/(portal)/layout.tsx` và các trang `/`, `/agents`, `/workflows`, `/executions`.
   - `src/app/(studio)/workflows/[workflowId]/studio/page.tsx` cho màn hình thiết kế đồ thị toàn màn hình.
2. Kiểm tra `npm run lint`, `npx tsc --noEmit` và `npm run build` để đảm bảo ứng dụng biên dịch hoàn hảo, tuân thủ nghiêm ngặt ranh giới Server/Client Components.

---

## 8. Tài Liệu Tham Khảo Chính (References)

1. **Vercel & Next.js Official Documentation**:
   - [Next.js App Router Project Structure & Colocation](https://nextjs.org/docs/app/getting-started/project-structure)
   - [Server and Client Component Composition Patterns](https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns)
   - [React Flow (`@xyflow/react`) Official Documentation & State Management with Zustand](https://reactflow.dev/learn/advanced-use/state-management)
2. **Community Architects & Thought Leaders**:
   - **Alan Alickovic**: [Bulletproof React — A simple, scalable, and powerful architecture for building production ready React applications](https://github.com/alan2207/bulletproof-react)
   - **Feature-Sliced Design Team**: [Using Feature-Sliced Design with Next.js App Router](https://feature-sliced.design/docs/guides/tech/with-nextjs)
   - **Dominik Dorfmeister (TkDodo)**: [Effective React Query Keys & Practical React Query](https://tkdodo.eu/blog/effective-react-query-keys)
   - **OpenAPI TypeScript Ecosystem**: [Type-Safe REST APIs with `openapi-typescript` & `openapi-fetch`](https://openapi-ts.dev/)
