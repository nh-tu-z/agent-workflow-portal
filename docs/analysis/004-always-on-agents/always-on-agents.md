# 004 — Always-On Agents (Frontend · `agent-workflow-portal`)

> **Trạng thái:** Kế hoạch đã chốt, chưa triển khai
> **Ngày:** 10/12/2026
> **Nguồn tham khảo:** [Building always-on agents](https://claude.com/resources/articles/building-always-on-agents) — William Hu, Anthropic (13/11/2026)
> **Tài liệu liên quan (backend):** `agent-workflow-orchestrator/docs/analysis/003-always-on-agents/always-on-agents.md`
> **Phạm vi tài liệu này:** chỉ phần frontend Next.js 15 / React 19 (`src/app`, `src/features`, `src/shared`). Toàn bộ persistence, worker, scheduler, LLM loop và channel dispatcher nằm ở tài liệu backend `003`.

---

## Mục lục

1. [Mục tiêu sản phẩm & mô hình trải nghiệm](#1-mục-tiêu-sản-phẩm--mô-hình-trải-nghiệm)
2. [Quyết định đã chốt & tác động lên Frontend](#2-quyết-định-đã-chốt--tác-động-lên-frontend)
3. [Hiện trạng codebase & gap analysis](#3-hiện-trạng-codebase--gap-analysis)
4. [Kiến trúc thông tin, điều hướng & routing](#4-kiến-trúc-thông-tin-điều-hướng--routing)
5. [Kiến trúc Feature-Sliced & cấu trúc thư mục](#5-kiến-trúc-feature-sliced--cấu-trúc-thư-mục)
6. [Đồng bộ OpenAPI, TanStack Query & SSE Realtime](#6-đồng-bộ-openapi-tanstack-query--sse-realtime)
7. [Đặc tả chi tiết từng màn hình & component](#7-đặc-tả-chi-tiết-từng-màn-hình--component)
8. [Cập nhật luồng HITL của Workflow hiện có](#8-cập-nhật-luồng-hitl-của-workflow-hiện-có)
9. [Quy chuẩn UI/UX theo Phosphor Emerald CRT (`DESIGN.md`)](#9-quy-chuẩn-uiux-theo-phosphor-emerald-crt-designmd)
10. [Lộ trình triển khai theo phase (khớp Backend)](#10-lộ-trình-triển-khai-theo-phase-khớp-backend)
11. [Kế hoạch kiểm thử & nghiệm thu](#11-kế-hoạch-kiểm-thử--nghiệm-thu)
12. [Rủi ro & ngoài phạm vi](#12-rủi-ro--ngoài-phạm-vi)

---

## 1. Mục tiêu sản phẩm & mô hình trải nghiệm

Khác với **Workflow Studio** (người dùng chủ động bấm Run và ngồi xem từng node chạy qua SSE), **Always-On Agent** hoạt động ngầm theo chu kỳ **Ngủ → Thức dậy (Run) → Lưu trạng thái → Ngủ tiếp**:

- Người dùng **không cần mở tab trình duyệt** để agent làm việc.
- Khi mở Portal, người dùng cần nắm được ngay trong vài giây:
  1. **Agent đang ngủ hay đang chạy?** Lần chạy gần nhất kết quả là gì (`Sent` / `Silent` / `Deferred` / `Failed`), lần thức dậy kế tiếp theo lịch là khi nào?
  2. **Có việc gì đang chờ người dùng quyết định không?** (Deferred tool call yêu cầu `Approve/Reject` hoặc câu hỏi `request_input` từ agent).
  3. **Agent đã gửi thông báo gì ra Outbox?** Cho phép đọc, đánh dấu đã đọc, và **trả lời (reply)** ngay trên Portal để đẩy event mới vào đúng session trong Inbox.
  4. **Kiểm soát & rèn giũa hành vi lâu dài của agent:** xem/sửa file trong `/memories/` (đặc biệt là `/memories/instructions.md`), quản lý lịch hẹn giờ (Timers), cấu hình quyền (Auto-mode & Tool rules), và cấu hình kênh gửi **Portal / Slack / Email**.

---

## 2. Quyết định đã chốt & tác động lên Frontend

| # | Quyết định | Tác động cụ thể lên `agent-workflow-portal` |
| :--- | :--- | :--- |
| **D1** | Hỗ trợ **Claude Messages API** (ưu tiên, mặc định) và **Agy CLI** (phụ) | Form tạo/sửa Always-On Agent có selector `Loop Provider`. Chọn `ClaudeMessagesApi` hiển thị kiểm tra credential `AnthropicApiKey` + thông báo hỗ trợ đầy đủ tool-use, prompt caching, mid-tool resume. Chọn `AgyCli` hiển thị **cảnh báo màu amber**: không hỗ trợ prompt caching và không hỗ trợ resume giữa tool call (tool High-risk sẽ bị `Deny` thay vì `Defer`). |
| **D2** | Tạo **loại agent mới** (`AlwaysOnAgent` bọc `Agent` hiện có) | Tách route và feature slice mới `/always-on-agents` (không nhồi vào `/agents` hay `/workflows`). Wizard tạo Always-On Agent cho phép chọn một `Agent` cơ sở từ danh sách `/api/v1/agents` (kế thừa model, system prompt, tools) và gắn `Workspace` tùy chọn. |
| **D3** | Backend **chỉ dùng SQLite** | Mọi dữ liệu runs, inbox, timers, memory, notifications tồn tại bền vững qua lần restart backend; frontend có thể hỗ trợ deep-link trực tiếp tới `?tab=approvals&callId=...` từ email/Slack. |
| **D4** | Outbox ưu tiên **Portal (SSE)** trước, cho phép cấu hình **Slack** và **Email** | Xây dựng **Notification Center** toàn cục trên Portal (SSE `/api/v1/notifications/stream` + badge unread + trang `/notifications` + drawer nhanh) **và** tab **Outbox & Channels** trong từng agent để cấu hình Slack (`IncomingWebhook` / `BotToken`) và Email (SMTP), chọn secret từ Credential Vault và bấm **Send Test**. |
| **D5** | **Refactor HITL của Workflow** sang deferred pattern (`202 Accepted` + lưu SQLite) | Cập nhật `ExecutionsHistoryView`, `WorkflowStudioWorkspace`, `useWorkflowStudioStore` và `useExecutionSseStream` để: (1) hydrate trạng thái `WaitingForApproval` + `pendingApprovalNodeId` từ REST khi reload trang/restart server, (2) xử lý phản hồi `202` bất đồng bộ mượt mà qua SSE. |
| **D6** | **Không dùng** Claude Managed Agents | Portal cung cấp đầy đủ UI quản trị cho cả 5 primitive: Inbox, Timers, Memory Editor, Permissions/Approvals, Outbox/Channels + Credential Vault. |

---

## 3. Hiện trạng codebase & gap analysis

| Thành phần hiện có trong `agent-workflow-portal` | Đánh giá | Thay đổi / Bổ sung cần thiết |
| :--- | :--- | :--- |
| `src/shared/api/client.ts` & `schema.d.ts` | Đã có `apiClient` (`get/post/put/delete/getSseUrl`) chuẩn RFC 9457 ProblemDetails và script `npm run api:gen-types` | Tái sử dụng hoàn toàn. Bổ sung `patch` nếu cần (hiện tại backend dùng `GET/POST/PUT/DELETE` nên không bắt buộc). Chạy lại `api:gen-types` sau mỗi phase backend. |
| `src/shared/components/portal-sidebar.tsx` | Danh sách nav tĩnh (`NAV_ITEMS`), chưa có badge số lượng realtime | Thêm mục **Always-On Agents** (`/always-on-agents`), **Notifications** (`/notifications`) với unread/pending approval badge, và **Credential Vault** (`/credentials`). |
| `src/app/(portal)/layout.tsx` | Layout gồm `PortalSidebar` + `<main>` | Mount `GlobalNotificationStreamProvider` ở cấp `(portal)/layout.tsx` để duy trì kết nối SSE `/api/v1/notifications/stream` xuyên suốt khi chuyển trang trong portal. |
| `src/features/executions/hooks/use-execution-sse-stream.ts` | Mở `EventSource` cho 1 `runId`, đóng khi `onerror` không reconnect | Giữ cho workflow run, nhưng viết hook tổng quát hơn `useSseSubscription` có **auto-reconnect backoff** + `heartbeat` watchdog cho `/api/v1/notifications/stream` và `/always-on-agents/{id}/runs/{runId}/stream`. |
| `src/features/workflow-studio/store/use-workflow-studio-store.ts` | `pendingApprovalNodeId` chỉ được set khi nhận SSE event `node.approval_required` | Nếu server restart hoặc user F5 trang khi run đang `WaitingForApproval`, SSE history in-memory trên server đã mất → cần hydrate `runStatus`, `steps`, `pendingApprovalNodeId` từ `GET /api/v1/runs/{runId}`. |
| `src/shared/ui/*` | Đã có `Button`, `Card`, `Dialog`, `AlertDialog`, `Input`, `Label`, `Select`, `Table`, `Badge`, `Checkbox`, `Accordion`, `Toaster`; đã cài `@radix-ui/react-tabs`, `@radix-ui/react-switch`, `@radix-ui/react-tooltip`, `@radix-ui/react-scroll-area` trong `package.json` nhưng chưa wrap hết trong `src/shared/ui/` | Wrap thêm `tabs.tsx`, `switch.tsx`, `tooltip.tsx`, `scroll-area.tsx`, `textarea.tsx` trong `src/shared/ui/` theo đúng token `DESIGN.md`. |
| `.agents/skills/impeccable/SKILL.md` (`GEMINI.md`) | Quy tắc bắt buộc của repo frontend trước khi code UI | Kiểm tra `.agents/skills/impeccable/SKILL.md` (chạy `npm run skills:install` nếu thiếu) trước khi bắt đầu code UI ở Phase FE-1. |

---

## 4. Kiến trúc thông tin, điều hướng & routing

### 4.1 Cấu trúc Sidebar (`PortalSidebar`)

Cập nhật `NAV_ITEMS` trong `src/shared/components/portal-sidebar.tsx` theo nhóm logic:

| Thứ tự | Label | Route | Icon (`lucide-react`) | Badge động |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `Overview` | `/` | `LayoutDashboard` | — |
| 2 | `Always-On Agents` | `/always-on-agents` | `Radar` (hoặc `Sparkles`) | Số `pendingCalls` đang `Waiting` (màu amber/red nếu > 0) |
| 3 | `Notifications` | `/notifications` | `Bell` | `unreadCount.total` (màu emerald; amber nếu có approval chờ) |
| 4 | `Workspace` | `/workspaces` | `FolderKanban` | — |
| 5 | `AI Agents` | `/agents` | `Bot` | — |
| 6 | `Workflows & Studio` | `/workflows` | `GitBranch` | — |
| 7 | `Execution Runs` | `/executions` | `Activity` | — |
| 8 | `MCP & Tool Registry` | `/tools` | `Wrench` | — |
| 9 | `Credential Vault` | `/credentials` | `KeyRound` | — |
| 10 | `AI Agent Config` | `/agent-config` | `PlugZap` | — |
| 11 | `FAQ` | `/faq` | `HelpCircle` | — |

### 4.2 Sơ đồ Route Next.js App Router (`src/app/(portal)/`)

```mermaid
flowchart TD
    LAYOUT["(portal)/layout.tsx\n+ PortalSidebar\n+ GlobalNotificationStream"] --> HOME["/ (Overview — thêm widget Always-On Summary)"]
    LAYOUT --> AOA_LIST["/always-on-agents\nDanh sách đội ngũ Always-On + Create Modal"]
    AOA_LIST --> AOA_DETAIL["/always-on-agents/[agentId]\nControl Plane chi tiết (7 Tabs qua ?tab=...)"]
    LAYOUT --> NOTIF["/notifications\nTrung tâm Outbox, Approval Cards & Quick Reply"]
    LAYOUT --> CRED["/credentials\nQuản lý Secret mã hoá (API Key, Slack, SMTP, HTTP Header)"]
    LAYOUT --> EXEC["/executions\n(Cập nhật HITL 202 + hydrate)"]
```

**Hỗ trợ Deep-Link từ Slack & Email (khớp mục 12 tài liệu Backend):**
- URL mẫu backend gửi trong Slack/Email: `{PortalBaseUrl}/always-on-agents/{agentId}?tab=approvals&callId={callId}`
- Trang `/always-on-agents/[agentId]` đồng bộ state tab với query param `?tab=overview|inbox|sessions|timers|memory|approvals|channels` và tự động scroll/highlight card `callId` nếu có.

---

## 5. Kiến trúc Feature-Sliced & cấu trúc thư mục

Tuân thủ nghiêm ngặt quy tắc phụ thuộc một chiều: `src/app -> src/features -> src/shared` (các feature không import chéo component nội bộ của nhau; phần dùng chung như `ApprovalDecisionCard` hoặc `CredentialPicker` đặt ở API public của feature hoặc nâng lên `src/shared` nếu ≥ 2 feature cần).

```text
src/
├── app/(portal)/
│   ├── always-on-agents/
│   │   ├── page.tsx                              # Fleet list page
│   │   └── [agentId]/
│   │       └── page.tsx                          # Agent Control Plane (7 tabs)
│   ├── notifications/
│   │   └── page.tsx                              # Unified Outbox & Approvals feed
│   └── credentials/
│       └── page.tsx                              # Encrypted Credential Vault page
│
├── features/
│   ├── always-on-agents/
│   │   ├── api/
│   │   │   ├── always-on-agent-queries.ts        # CRUD, pause/resume, loop-providers
│   │   │   ├── always-on-inbox-queries.ts        # list events, ingest manual event, retry dead-letter
│   │   │   ├── always-on-runs-queries.ts         # sessions, close session, runs list/detail
│   │   │   ├── always-on-timers-queries.ts       # timers CRUD, fire-now, preview-cron
│   │   │   ├── always-on-memory-queries.ts       # list files, read/write/delete file (409 handling)
│   │   │   ├── always-on-approvals-queries.ts    # pending-calls list, submit decision
│   │   │   └── always-on-channels-queries.ts     # channels CRUD, test channel delivery
│   │   ├── hooks/
│   │   │   └── use-always-on-run-sse-stream.ts   # Live debug stream cho 1 AgentRun đang chạy
│   │   ├── components/
│   │   │   ├── always-on-agents-fleet-view.tsx   # Trang danh sách + filter + status cards
│   │   │   ├── upsert-always-on-agent-dialog.tsx # Form tạo/cập nhật agent + policies
│   │   │   ├── always-on-agent-detail-view.tsx   # Header trạng thái + thanh 7 tabs
│   │   │   ├── wake-agent-event-dialog.tsx       # Modal bắn event thủ công / gửi tin nhắn
│   │   │   ├── tabs/
│   │   │   │   ├── agent-overview-runs-tab.tsx   # Metrics, danh sách Runs + live SSE drawer
│   │   │   │   ├── agent-inbox-tab.tsx           # Bảng events + Webhook URL/HMAC card + Retry
│   │   │   │   ├── agent-sessions-tab.tsx        # Danh sách sessions + Transcript block viewer
│   │   │   │   ├── agent-timers-tab.tsx          # Follow-ups & Schedules + Cron builder/preview
│   │   │   │   ├── agent-memory-tab.tsx          # Cây /memories/ + Editor + 409 conflict modal
│   │   │   │   ├── agent-approvals-tab.tsx       # Pending calls (Approve/Reject/Question) + Rules
│   │   │   │   └── agent-channels-tab.tsx        # Cấu hình Portal/Slack/Email + Delivery log
│   │   │   └── shared/
│   │   │       ├── pending-call-decision-card.tsx# Card duyệt tool / trả lời request_input
│   │   │       ├── run-outcome-badge.tsx         # Sent | Silent | Deferred | Failed
│   │   │       └── agent-wake-state-pill.tsx     # Sleeping | Running | AwaitingApproval | Paused
│   │
│   ├── notifications/
│   │   ├── api/
│   │   │   └── notification-queries.ts           # list, unread-count, mark read, read-all, reply
│   │   ├── hooks/
│   │   │   └── use-notifications-sse-stream.ts   # Global SSE /api/v1/notifications/stream
│   │   ├── stores/
│   │   │   └── use-notification-stream-store.ts  # Trạng thái kết nối SSE (Connected/Reconnecting)
│   │   └── components/
│   │       ├── global-notification-listener.tsx  # Mount ở (portal)/layout.tsx
│   │       ├── notifications-center-view.tsx     # Trang /notifications
│   │       └── notification-reply-inline-form.tsx# Trả lời tin nhắn → đẩy event vào session
│   │
│   ├── credentials/
│   │   ├── api/
│   │   │   └── credential-queries.ts             # list, create, update/rotate, delete
│   │   └── components/
│   │       ├── credentials-vault-view.tsx        # Trang /credentials
│   │       ├── upsert-credential-dialog.tsx      # Tạo/xoay secret theo Kind
│   │       └── credential-select-field.tsx       # Dropdown chọn secret + nút "+ New Secret" tại chỗ
│   │
│   ├── executions/                               # Cập nhật HITL 202
│   └── workflow-studio/                          # Cập nhật hydrate run & HITL 202
│
└── shared/
    ├── hooks/
    │   └── use-reconnecting-event-source.ts      # Wrapper EventSource có backoff + heartbeat timeout
    └── ui/
        ├── tabs.tsx                              # Radix Tabs chuẩn CRT theme
        ├── switch.tsx                            # Radix Switch chuẩn CRT theme
        ├── tooltip.tsx                           # Radix Tooltip
        ├── scroll-area.tsx                       # Radix ScrollArea
        └── textarea.tsx                          # Monospace/body textarea chuẩn form
```

---

## 6. Đồng bộ OpenAPI, TanStack Query & SSE Realtime

### 6.1 Quy trình Type-Safe API

1. Sau mỗi phase backend hoàn tất endpoint và chạy ở `http://localhost:5080`, chạy:
   ```bash
   npm run api:gen-types
   ```
   để sinh lại `src/shared/api/schema.d.ts` từ `http://localhost:5080/openapi/v1.json`.
2. Không viết tay interface DTO trùng lặp nếu đã có trong `schema.d.ts`; chỉ re-export alias rõ nghĩa tại `schema.d.ts` hoặc `features/*/api/*.ts` theo đúng quy ước hiện tại của repo.

### 6.2 Thiết kế Query Keys & Stale Time

| Namespace key | Hook chính | `staleTime` | Chiến lược cập nhật |
| :--- | :--- | :--- | :--- |
| `["always-on-agents"]` | `useAlwaysOnAgentsListQuery`, `useAlwaysOnAgentDetailQuery(id)` | `15s` | Invalidate khi nhận SSE `agent.status_changed`, `notification.created`, `approval.resolved`, hoặc sau mutation |
| `["always-on-inbox", id]` | `useAgentEventsQuery(id, status)` | `10s` | Refetch khi mở tab + nút Refresh + sau `ingest`/`retry` |
| `["always-on-sessions", id]` | `useAgentSessionsQuery(id)`, `useAgentSessionDetailQuery(id, sid)` | `10s` | Invalidate khi run hoàn tất hoặc sau khi gửi reply |
| `["always-on-runs", id]` | `useAgentRunsQuery(id)`, `useAgentRunDetailQuery(id, runId)` | `10s` | Live stream qua SSE khi `status === "Running"` |
| `["always-on-timers", id]` | `useAgentTimersQuery(id)` | `30s` | Invalidate sau CRUD / `fire-now` |
| `["always-on-memory", id]` | `useAgentMemoryFilesQuery(id)`, `useAgentMemoryFileQuery(id, path)` | `15s` | Cập nhật cache trực tiếp bằng response của `PUT /memory/file` (nhận `version` mới) |
| `["pending-calls"]` | `useGlobalPendingCallsQuery()`, `useAgentPendingCallsQuery(id)` | `10s` | Invalidate tức thì qua global SSE `notification.created` (`Kind=ApprovalRequest`) & `approval.resolved` |
| `["notifications"]` | `useNotificationsQuery(filters)`, `useUnreadNotificationsCountQuery()` | `15s` | Cập nhật realtime từ global SSE |
| `["credentials"]` | `useCredentialsListQuery()` | `60s` | Invalidate sau create/update/delete |

### 6.3 Hook `useReconnectingEventSource` & Global Notification Stream

`EventSource` mặc định của trình duyệt đôi khi kẹt khi server restart hoặc mạng đứt ngầm. Tạo `src/shared/hooks/use-reconnecting-event-source.ts`:

- Lắng nghe danh sách `eventTypes` được truyền vào + sự kiện `heartbeat` (backend phát mỗi 25s).
- Nếu quá **45 giây** không nhận bất kỳ frame nào → chủ động `close()` và mở lại với **exponential backoff** (`1s → 2s → 5s → 10s → tối đa 30s`, kèm jitter).
- Khi kết nối lại thành công sau khi từng mất kết nối → gọi callback `onReconnected()` để **invalidate** `["notifications"]`, `["pending-calls"]`, `["always-on-agents"]` (bù cho các event bị lỡ trong lúc server tắt).

**Luồng xử lý của `GlobalNotificationListener` (`GET /api/v1/notifications/stream`):**

```mermaid
sequenceDiagram
    participant SSE as /api/v1/notifications/stream
    participant GL as GlobalNotificationListener
    participant QC as TanStack QueryClient
    participant TS as TerminalToaster
    SSE->>GL: event: notification.created (payload NotificationDto)
    GL->>QC: invalidate ["notifications"], ["always-on-agents"]
    alt kind == "ApprovalRequest"
        GL->>QC: invalidate ["pending-calls"]
        GL->>TS: toast.warning("Approval Required: " + agentName, CTA mở card)
    else priority == "High" || kind == "RunFailure"
        GL->>TS: toast.info/error(title)
    end
    SSE->>GL: event: approval.resolved
    GL->>QC: invalidate ["pending-calls"], ["notifications"], ["always-on-runs"]
```

---

## 7. Đặc tả chi tiết từng màn hình & component

### 7.1 Trang Danh sách Đội ngũ (`/always-on-agents`)

- **Header bar:** Tiêu đề `ALWAYS-ON AGENTS`, chỉ báo kết nối SSE (`STREAM: LIVE` chấm xanh emerald hoặc `RECONNECTING...` màu amber), bộ lọc trạng thái (`All`, `Active`, `Awaiting Approval`, `Paused`), ô tìm kiếm tên, nút chính `+ New Always-On Agent`.
- **Summary strip (4 thẻ metric nhỏ):**
  1. `Active Agents` (đang bật chu kỳ wake-sleep)
  2. `Awaiting Human Input` (tổng `awaitingApprovalCount` — click lọc ngay các agent cần duyệt)
  3. `Pending Inbox Events` (tổng event đang xếp hàng)
  4. `Unread Outbox Messages` (link sang `/notifications?unreadOnly=true`)
- **Agent Cards / Table Row:** Mỗi `AlwaysOnAgentSummaryDto` hiển thị:
  - Tên, mô tả ngắn, badge `AgentWakeStatePill` (`SLEEPING` màu muted/teal, `RUNNING` xanh lá nhấp nháy nhẹ, `AWAITING APPROVAL` vàng amber viền nổi, `PAUSED` xám).
  - Provider badge (`CLAUDE MESSAGES API` hoặc `AGY CLI`) + tên `Agent` cơ sở.
  - Dòng telemetry monospace: `Inbox: 0 pending · Last run: 4m ago (SILENT) · Next timer: in 38m`.
  - Quick actions: `Send Event`, `Pause / Resume`, `Open Control Plane →`.

### 7.2 Dialog Tạo / Cấu hình Always-On Agent (`UpsertAlwaysOnAgentDialog`)

Chia thành 4 nhóm gọn bằng Tabs hoặc Accordion trong Dialog (dùng `react-hook-form` + `zod`):

1. **Identity & Brain:**
   - `Name`, `Description`
   - `Base Specialist Agent` (dropdown lấy từ `/api/v1/agents`, hiển thị kèm model & số tool của agent đó)
   - `Workspace` (dropdown tùy chọn từ `/api/v1/workspaces`)
   - `Loop Provider`: lấy từ `GET /api/v1/always-on-agents/loop-providers`:
     - `ClaudeMessagesApi` (Recommended): nếu `isAvailable === false` (chưa có `AnthropicApiKey` trong Credential Vault và không có env key), hiện nút nhanh `+ Add Anthropic API Key` mở `UpsertCredentialDialog` ngay tại chỗ.
     - `AgyCli`: hiện hộp cảnh báo rõ các giới hạn capability (`SupportsMidToolResume = false`, `SupportsPromptCaching = false`).
   - `Model Override` (input tùy chọn, placeholder theo model của Base Agent).
   - `Initial Instructions` (chỉ khi tạo mới): textarea monospace seed thẳng vào `/memories/instructions.md`.
2. **Permissions & Safety:**
   - Switch `Auto Mode Classifier` (dùng model Haiku tự động đánh giá rủi ro cho tool mức Medium).
   - Switch `Read-Only Memory` (khuyên bật khi agent đọc webhook/nội dung bên ngoài không tin cậy).
   - Danh sách `Tool Rules`: thêm/xóa dòng `{ toolPattern (vd: "github.*", "filesystem.delete"), decision: "Allow" | "Defer" | "Deny" }`.
3. **Outbox Pacing & Quiet Hours:**
   - `Max Messages / Hour` (mặc định `4`).
   - `Quiet Hours`: bật/tắt, giờ bắt đầu (`22:00`), giờ kết thúc (`07:00`), `TimeZone` (mặc định lấy `Intl.DateTimeFormat().resolvedOptions().timeZone`, vd `Asia/Ho_Chi_Minh`). Ghi chú rõ: *Approval Request và tin High-priority vẫn đi qua Quiet Hours*.
   - Switch `Digest Low-Priority Messages`.
4. **Session & Run Budgets:**
   - `Max Runs / Hour` (`12`), `Max Tool Iterations / Run` (`25`), `Max Context Tokens` (`120000`), `Idle Session Timeout (minutes)` (`1440`).
   - `Mid-Run Inbox Strategy`: `NextRun` (mặc định, an toàn nhất) | `Fold` | `Interrupt`.

### 7.3 Trang Chi tiết Agent Control Plane (`/always-on-agents/[agentId]`)

**Sticky Control Header:**
- Breadcrumb `Always-On Agents / {agent.name}`, `AgentWakeStatePill`, nút `Wake / Send Message` (`WakeAgentEventDialog`), nút `Pause` / `Resume`, nút `Settings` (mở lại `UpsertAlwaysOnAgentDialog`), nút `Delete` (`AlertDialog` xác nhận).

**7 Tabs chuyên biệt:**

#### Tab 1 — `Overview & Runs` (`?tab=overview`)
- Cột trái / Bảng chính: danh sách `AgentRunDto` mới nhất trước, gồm: thời gian bắt đầu, thời lượng, số event tiêu thụ, `RunOutcomeBadge` (`SENT` emerald, `SILENT` silver, `DEFERRED` amber, `FAILED` red), số vòng tool (`toolIterations`), và cột token chi tiết:
  - Hiển thị tỉ lệ tiết kiệm prompt cache: `In: 2.1k (Cache Read: 18.4k ⚡) · Out: 420`.
- Click vào 1 Run → mở panel chi tiết bên phải:
  - Danh sách event đã được gộp (batch) vào run đó.
  - Nhật ký các quyết định `Permission` trong run (`Allow` / `Deny` / `Defer` + nguồn: rule, risk level hay auto-mode classifier).
  - Nếu `run.status === "Running"`, tự động kích hoạt `useAlwaysOnRunSseStream(agentId, run.id)` để stream trực tiếp `run.text_delta`, `run.tool_call`, `run.tool_result` như một màn hình terminal sống.

#### Tab 2 — `Event Inbox` (`?tab=inbox`)
- **Webhook Integration Card (thu gọn được):** hiển thị endpoint nhận webhook cho agent này:
  `POST {API_BASE_URL}/api/v1/hooks/{agentId}/{source}` kèm hướng dẫn truyền header `X-Delivery-Id` (dedupe) và `X-Hook-Signature` + nút copy lệnh `curl` mẫu để test nhanh.
- **Bộ lọc:** `All` | `Pending` | `Processing` | `Done` | `Failed` | `DeadLetter`.
- **Bảng Events:** `ReceivedAt`, `Source` (`user`, `webhook`, `timer`, `approval`, `notification_reply`), `Type`, `ExternalId`, `Status`, `Attempts`, `RunId` (click nhảy sang run tương ứng).
- Mở rộng dòng để xem JSON payload & `LastError`. Với event `Failed` / `DeadLetter`, hiển thị nút **`Retry`** (`POST .../events/{eventId}/retry`).

#### Tab 3 — `Sessions & Transcript` (`?tab=sessions`)
- Bố cục 2 cột (Master-Detail giống `WorkspacesManagementView` hiện có):
  - **Cột trái (Sessions list):** lọc theo `Active` / `AwaitingInput` / `Closed`. Mỗi item hiện tiêu đề/ID rút gọn, trạng thái, thanh tiến trình `tokenCount / maxContextTokens` (đổi màu vàng khi gần ngưỡng compact `80%`), `lastRunAtUtc`.
  - **Cột phải (Transcript Viewer):**
    - Nếu session có `compactedSummary`, hiển thị khối accordion ở đầu: `[COMPACTED MEMORY SUMMARY OF EARLIER TURNS]`.
    - Render từng message theo content block của Claude Messages API:
      - `text`: markdown/prose sạch sẽ; nếu có thẻ `<event ...>` hoặc `<untrusted_content>` thì render khung viền cảnh báo rõ nguồn dữ liệu bên ngoài.
      - `tool_use`: hộp monospace thu gọn được với tên tool + JSON arguments.
      - `tool_result`: hộp kết quả (màu đỏ nếu `is_error`, badge `[REDACTED]` nếu có chuỗi `***`).
    - Cuối khung có ô **Send message to this session** (`POST .../events` với `sessionId` hiện tại) và nút **Close Session**.

#### Tab 4 — `Timers & Schedules` (`?tab=timers`)
- Chia 2 bảng hoặc bộ lọc theo `Kind`:
  1. **Recurring Schedules (`Schedule`):** lịch định kỳ (vd báo cáo 08:00 sáng mỗi ngày). Hiển thị biểu thức Cron, TimeZone, `nextOccurrencesUtc` (3 mốc kế tiếp quy đổi ra giờ local và UTC), `lastFiredAtUtc`, `fireCount`.
  2. **Proactive Follow-Ups (`FollowUp`):** deadline một lần do chính agent đặt qua tool `set_follow_up` (`CreatedBy = agent`) hoặc do người dùng đặt (`CreatedBy = user`), kèm đếm ngược `Due in ...` và ghi chú payload.
- **Dialog Tạo / Sửa Timer:**
  - Chọn `Schedule` hoặc `FollowUp`.
  - Khi chọn `Schedule`: có các preset nhanh (`Every 15 minutes`, `Hourly`, `Daily at 08:00`, `Weekdays at 09:00`, `Weekly Monday 09:00`) + ô nhập Cron tùy chỉnh + chọn TimeZone.
  - Gọi debounced `POST /api/v1/always-on-agents/timers/preview-cron` (300ms) để hiển thị trực tiếp **5 thời điểm kích hoạt kế tiếp** hoặc báo lỗi cú pháp cron ngay dưới ô input.
- Hành động trên từng dòng: **`Fire Now`** (test ngay lập tức, trả `202`) và **`Cancel`**.

#### Tab 5 — `Memory Files` (`?tab=memory`)
- Banner thông tin nếu agent đang bật `ReadOnlyMemory` (*Agent chỉ có quyền đọc; bạn vẫn có thể chỉnh sửa thủ công tại đây*).
- Bố cục 2 cột kiểu IDE:
  - **Cột trái (File Tree `/memories/`):** nhóm theo thư mục (`instructions.md` ghim đầu tiên với icon đặc biệt, `user-notes/`, `tasks/`, `past-messages.md`), nút `+ New File`, hiển thị kích thước & `v{version}`.
  - **Cột phải (File Editor):**
    - Thanh metadata: đường dẫn đầy đủ, `Version: v4`, `Last updated by: AGENT (Run #a8f2) · 12m ago`, nút `Delete File` (khóa nút xóa với 4 file hệ thống gốc, chỉ cho xóa nội dung), nút `Save Changes`.
    - Textarea monospace toàn chiều cao (cảnh báo khi vượt giới hạn `100 KB`).
    - **Xử lý xung đột Optimistic Concurrency (`409 Conflict` — `Memory.VersionConflict`):** Nếu trong lúc người dùng đang gõ mà một run của agent vừa cập nhật file đó, khi bấm Save gặp `409`: mở modal so sánh phiên bản mới trên server và bản nháp của người dùng (`Reload Server Version` hoặc `Overwrite with My Draft` dùng `version` mới).

#### Tab 6 — `Approvals & Permissions` (`?tab=approvals`)
- Đọc query param `?callId=...` để tự động cuộn tới và làm nổi bật yêu cầu cần duyệt.
- **Phần trên — Pending Tool Calls (`Waiting`):** sử dụng component dùng chung `PendingCallDecisionCard`:
  - Nếu `Kind === "Approval"`: hiển thị tên tool, mức rủi ro, lý do defer (từ rule hay từ Auto-mode classifier), trình xem JSON `argsJson`, đồng hồ đếm ngược tới `expiresAtUtc`, ô nhập `Comment` tùy chọn, nút **`Approve & Resume Session`** (emerald) và **`Reject`** (red).
  - Nếu `Kind === "Question"` (từ tool `request_input`): hiển thị câu hỏi `prompt` của agent, danh sách radio/button nếu có `optionsJson` + ô nhập câu trả lời tự do, nút **`Send Answer & Resume`**.
- **Phần dưới — History & Permission Rules:** bảng lịch sử các call đã `Approved` / `Rejected` / `Answered` / `Expired` + nút mở nhanh phần sửa `PermissionProfile` của agent.

#### Tab 7 — `Outbox & Channels` (`?tab=channels`)
- **Phần 1 — Cấu hình Kênh gửi (3 loại kênh theo Quyết định D4):**
  1. **Portal Notification Stream** (Card mặc định `Built-in · Always Active`): hiển thị liên kết tới `/notifications`.
  2. **Slack Channel** (`+ Add Slack Channel` / Edit):
     - Chọn chế độ:
       - `IncomingWebhook`: chọn hoặc tạo mới credential loại `SlackWebhookUrl`.
       - `BotToken`: chọn hoặc tạo mới credential loại `SlackBotToken` + nhập `Channel ID` (vd `C0123456789`).
     - Chọn `MinPriority` (`Low` | `Normal` | `High`), switch `Enabled`.
     - Nút **`Send Test Message`** (`POST .../channels/{channelId}/test`) hiển thị kết quả tức thì.
     - Ghi chú UX nhỏ dưới form: *Các yêu cầu duyệt (Approval Request) gửi qua Slack sẽ đính kèm nút mở thẳng Portal để bạn xác nhận an toàn.*
  3. **Email Channel (SMTP)** (`+ Add Email Channel` / Edit):
     - Các trường: `Display Name`, `SMTP Host`, `SMTP Port` (mặc định `587`), switch `STARTTLS`, `Username`, chọn hoặc tạo mới credential loại `SmtpPassword`, `From Address`, `From Name`, danh sách `To Addresses` (chips/comma-separated), `MinPriority` (mặc định `High`).
     - Nút **`Send Test Email`**.
- **Phần 2 — Outbox Delivery Log:** danh sách tin nhắn gần đây của agent kèm trạng thái gửi độc lập của từng kênh (`Portal: Sent`, `Slack: Sent`, `Email: Retrying 2/6 - SMTP timeout`).

### 7.4 Trang Trung tâm Thông báo (`/notifications`)

- Gom toàn bộ đầu ra từ mọi Always-On Agent vào một hộp thư đến gọn gàng cho người vận hành:
  - Bộ lọc: `Unread Only`, lọc theo `Agent`, lọc theo `Kind` (`All`, `Approval Requests`, `Messages`, `Digests`, `Run Failures`), nút `Mark All as Read`.
  - Mỗi thẻ thông báo:
    - Chấm xanh lá nếu `isRead === false` (tự đánh dấu đã đọc khi click hoặc bấm nút).
    - Tên agent (link sang `/always-on-agents/[agentId]`), badge `Priority`, thời gian, nội dung markdown.
    - Nếu thông báo gắn với `pendingCallId` và `pendingCallStatus === "Waiting"` → **nhúng trực tiếp `PendingCallDecisionCard` ngay trong dòng thông báo** để người dùng bấm Approve/Reject/Trả lời mà không cần chuyển trang.
    - Nếu thông báo có `sessionId` → nút **`Reply to Agent`**: mở ô nhập nhanh ngay bên dưới, gửi `POST /api/v1/notifications/{id}/reply` → toast `"Reply queued to agent inbox"` (trả `202`).

### 7.5 Trang Credential Vault (`/credentials`)

- Quản lý tập trung các bí mật được mã hóa bằng Data Protection ở backend (dùng bởi Claude Messages loop, Slack, Email SMTP, và MCP/HTTP proxy):
  - Bảng danh sách: `Name`, `Kind` (`AnthropicApiKey`, `SlackWebhookUrl`, `SlackBotToken`, `SmtpPassword`, `HttpHeader`), `Host Pattern` & `Header Name` (nếu là `HttpHeader`), giá trị che `••••••••{last4}`, `UpdatedAt`, nút `Rotate / Edit` và `Delete`.
  - **Bảo mật UI tuyệt đối:** ô nhập `Secret Value` luôn là `type="password"` (có nút giữ để xem tạm thời *trước* khi gửi đi), sau khi lưu không bao giờ tải lại được plaintext; khi Edit, để trống ô value nghĩa là giữ nguyên secret cũ.
  - Nếu xóa credential đang được một kênh Slack/Email tham chiếu (`409 Conflict`), hiển thị thông báo lỗi rõ ràng từ ProblemDetails.

### 7.6 Cập nhật nhẹ trang Overview (`/`)

- Thêm 1 thẻ tóm tắt **Always-On Fleet Status** trên dashboard `/` (số agent active, số approval đang chờ, 3 thông báo outbox mới nhất) để người dùng vừa vào trang chủ đã nắm được tình hình.

---

## 8. Cập nhật luồng HITL của Workflow hiện có

Theo Quyết định **D5** và mục 13 tài liệu Backend, `POST /api/v1/runs/{runId}/steps/{nodeId}/approval` chuyển từ cơ chế giữ kết nối chờ đồng bộ (`200 OK`) sang cơ chế **deferred không chặn worker (`202 Accepted` + lưu SQLite)**.

Các chỉnh sửa cụ thể ở frontend:

1. **`src/features/executions/api/execution-queries.ts`:**
   - Giữ nguyên chữ ký `useResolveStepApprovalMutation` (vì `apiClient.post` xử lý mọi mã `2xx` có JSON body như nhau và backend vẫn trả `WorkflowRunDto`), nhưng cập nhật `onSuccess` để đẩy `WorkflowRunDto` mới vào cache `executionKeys.detail(runId)` + invalidate `executionKeys.all`.
   - Bổ sung hook `useWorkflowRunDetailQuery(runId: string | null)` (`GET /api/v1/runs/{runId}`).
2. **`src/features/workflow-studio/store/use-workflow-studio-store.ts`:**
   - Thêm action `hydrateFromWorkflowRun(run: WorkflowRunDto)`: khôi phục `activeRunId`, `runStatus`, `nodeExecutionStates` từ `run.steps`, và `pendingApprovalNodeId` (từ trường mới `run.pendingApprovalNodeId ?? run.steps.find(s => s.status === "WaitingForApproval")?.nodeId ?? null`).
3. **`src/features/workflow-studio/components/workflow-studio-workspace.tsx`:**
   - Lưu `activeRunId` lên URL query `?runId=...` (tùy chọn nhưng rất hữu ích): khi người dùng F5 trang hoặc **backend vừa restart trong lúc chờ duyệt**, studio gọi `GET /api/v1/runs/{runId}` → `hydrateFromWorkflowRun(run)` để dựng lại đúng banner vàng/đỏ `WaitingForApproval` và mở lại SSE stream `/api/v1/runs/{runId}/stream`.
   - Khi người dùng bấm **Approve**: chuyển trạng thái nút sang `"Resuming..."`, xóa `pendingApprovalNodeId` ngay khi nhận response `202` (status `Running`), và tiếp tục nhận các event `node.approved` → `node.delta` → `run.completed` từ SSE (kèm polling fallback `GET /runs/{runId}` mỗi 3s nếu SSE bị ngắt sau restart).
4. **`src/features/executions/components/executions-history-view.tsx`:**
   - Khi đang có bất kỳ run nào ở trạng thái `Queued` hoặc `Running`, bật `refetchInterval: 3000` trên `useWorkflowRunsListQuery` để sau khi bấm Approve (`202`), bảng lịch sử tự cập nhật tới khi run chuyển sang `Succeeded` / `Failed` (trước đây mutation chờ chạy xong mới trả `200`, nay trả `202` ngay lập tức).

---

## 9. Quy chuẩn UI/UX theo Phosphor Emerald CRT (`DESIGN.md`)

Mọi màn hình mới bắt buộc tuân thủ bảng token của `DESIGN.md` và kiểm tra qua skill **Impeccable** (`.agents/skills/impeccable/SKILL.md`):

- **Bảng màu ngữ nghĩa cho trạng thái Always-On:**
  - `Running` / `Sent` / `Stream Live`: `status-emerald` (`#4ade80`) trên nền `rgba(34, 197, 94, 0.12)`.
  - `Sleeping` / `Silent`: `secondary-teal` (`#2dd4bf`) hoặc `term-silver` (`#a7c4b2`) trên `term-elevated` (`#142019`) — truyền tải cảm giác "ngủ yên tĩnh, không tốn token".
  - `Awaiting Approval` / `Deferred`: `status-amber` (`#facc15`) với viền `rgba(250, 204, 21, 0.35)` — thu hút sự chú ý ngay lập tức nhưng không báo động giả như lỗi đỏ.
  - `Failed` / `DeadLetter` / `Denied`: `status-red-bright` (`#f87171`).
- **Typography:**
  - Mọi ID, đường dẫn `/memories/...`, biểu thức Cron (`0 8 * * *`), số liệu token/cache, JSON args của tool và log transcript dùng `JetBrains Mono` (`font-mono`, `tabular-nums`).
  - Nội dung tin nhắn outbox, câu hỏi `request_input` và mô tả chính sách dùng `IBM Plex Sans` dễ đọc.
- **Không lạm dụng hiệu ứng:** không dùng glow loè loẹt ngoài các lớp shadow chuẩn trong `DESIGN.md`; animation nhấp nháy chỉ dùng cho chấm trạng thái `RUNNING` và tôn trọng `prefers-reduced-motion`.
- **Responsive & Accessibility:** Sidebar và bảng 2 cột (Sessions, Memory) thu gọn thành stacked/drawer trên màn hình `< 1024px`; mọi nút icon đều có `aria-label`, focus ring `2px solid #4ade80`.

---

## 10. Lộ trình triển khai theo phase (khớp Backend)

```mermaid
flowchart LR
    F0["FE-P0 Shared UI & SSE Foundation\n(khớp BE P0)"] --> F1["FE-P1 Fleet CRUD & Inbox Tab\n(khớp BE P1)"]
    F1 --> F2["FE-P2 Runs, Sessions & Live Run Stream\n(khớp BE P2/P2b)"]
    F2 --> F3["FE-P3 Memory Tree & Editor\n(khớp BE P3)"]
    F2 --> F4["FE-P4 Timers & Cron Preview\n(khớp BE P4)"]
    F2 --> F5["FE-P5 Credential Vault, Approvals & HITL 202\n(khớp BE P5)"]
    F5 --> F6["FE-P6 Notifications Center, Slack & Email Channels\n(khớp BE P6)"]
```

### FE-P0 — Nền tảng Shared UI, Skill Check & SSE Helper (1–2 ngày · khớp BE P0)

| # | Task |
| :--- | :--- |
| 0.1 | Kiểm tra / cài `.agents/skills/impeccable/SKILL.md` theo `GEMINI.md` |
| 0.2 | Tạo các wrapper `src/shared/ui/{tabs,switch,tooltip,scroll-area,textarea}.tsx` theo token `DESIGN.md` |
| 0.3 | Viết `useReconnectingEventSource` (auto-reconnect backoff + heartbeat timeout + callback `onReconnected`) |

**DoD:** `npm run typecheck` và `npm run lint` xanh; các primitive UI mới render đúng theme tối CRT.

### FE-P1 — Quản lý Đội ngũ Always-On Agents & Event Inbox (3–4 ngày · khớp BE P1)

| # | Task |
| :--- | :--- |
| 1.1 | Chạy `npm run api:gen-types` lấy schema P1; viết `always-on-agent-queries.ts` & `always-on-inbox-queries.ts` |
| 1.2 | Thêm mục `Always-On Agents` vào `PortalSidebar`; tạo route `/always-on-agents` (`AlwaysOnAgentsFleetView`) |
| 1.3 | `UpsertAlwaysOnAgentDialog` + `WakeAgentEventDialog` + thao tác Pause/Resume/Delete |
| 1.4 | Khung trang `/always-on-agents/[agentId]` (`AlwaysOnAgentDetailView` đồng bộ `?tab=...`) và hoàn thiện **Tab `Event Inbox`** (bảng event, Webhook URL/HMAC copy card, nút `Retry` dead-letter) |

**DoD:** Tạo được Always-On Agent, tạm dừng/kích hoạt lại, bắn event test từ UI thấy event chuyển `Pending → Processing → Done`, copy được lệnh `curl` webhook.

### FE-P2 — Overview, Runs, Sessions Transcript & Live Debug Stream (4 ngày · khớp BE P2 & P2b)

| # | Task |
| :--- | :--- |
| 2.1 | Cập nhật `schema.d.ts`; tích hợp `GET /loop-providers` vào dialog tạo agent (hiện cảnh báo capability khi chọn `AgyCli`) |
| 2.2 | Hoàn thiện **Tab `Overview & Runs`** (bảng run, `RunOutcomeBadge`, hiển thị token + cache hit, drawer chi tiết run) |
| 2.3 | `useAlwaysOnRunSseStream` hiển thị trực tiếp tiến trình của run đang `Running` |
| 2.4 | Hoàn thiện **Tab `Sessions & Transcript`** (danh sách session, thanh dung lượng context/compaction, renderer block `text`/`tool_use`/`tool_result`/`<untrusted_content>`, gửi tin tiếp nối session, đóng session) |

**DoD:** Theo dõi được trọn vẹn một lượt thức dậy của agent bằng Claude Messages API và Agy CLI; đọc rõ lịch sử tool call và gửi tin nhắn nối tiếp vào cùng một session.

### FE-P3 — Memory Files Explorer & Concurrency-Safe Editor (2–3 ngày · khớp BE P3)

| # | Task |
| :--- | :--- |
| 3.1 | `always-on-memory-queries.ts` + cây thư mục ảo `/memories/` |
| 3.2 | Trình soạn thảo file + khóa xóa 4 file gốc + banner `ReadOnlyMemory` |
| 3.3 | Modal giải quyết xung đột `409 VersionConflict` khi cả người và agent cùng sửa một file |

**DoD:** Xem và sửa `/memories/instructions.md` trực tiếp trên trình duyệt; giả lập lỗi `409` hiển thị đúng hộp thoại so sánh/tải lại mà không làm mất chữ người dùng vừa gõ.

### FE-P4 — Timers & Cron Schedule Builder (2–3 ngày · khớp BE P4)

| # | Task |
| :--- | :--- |
| 4.1 | `always-on-timers-queries.ts` + **Tab `Timers & Schedules`** (tách rõ Schedules định kỳ và Follow-Ups của agent) |
| 4.2 | Modal tạo/sửa Timer với Cron presets, TimeZone selector và live preview 5 lần chạy kế tiếp (`preview-cron`) |
| 4.3 | Thao tác `Fire Now` và `Cancel` |

**DoD:** Nhập cron sai báo lỗi ngay; nhập cron đúng hiện chính xác 5 thời điểm chạy tiếp theo theo múi giờ đã chọn; bấm `Fire Now` thấy event xuất hiện bên tab Inbox.

### FE-P5 — Credential Vault, Approvals & Refactor HITL Workflow (4–5 ngày · khớp BE P5)

| # | Task |
| :--- | :--- |
| 5.1 | Trang `/credentials` (`CredentialsVaultView`, `UpsertCredentialDialog`, `CredentialSelectField` không bao giờ lộ secret) |
| 5.2 | `PendingCallDecisionCard` (hỗ trợ cả `Approval` cho tool High-risk và `Question` cho `request_input`) + **Tab `Approvals & Permissions`** + hỗ trợ deep-link `?tab=approvals&callId=...` |
| 5.3 | Badge số lượng `pendingCalls` trên `PortalSidebar` |
| 5.4 | **Cập nhật HITL Workflow hiện có** (mục 8): `hydrateFromWorkflowRun`, xử lý `202 Accepted` bất đồng bộ trong `WorkflowStudioWorkspace` và polling tự động trên `ExecutionsHistoryView` |

**DoD:** Duyệt/từ chối tool call hoặc trả lời câu hỏi của Always-On Agent giúp session chạy tiếp; F5 trang Workflow Studio hoặc restart backend giữa lúc workflow chờ duyệt vẫn hiện lại đúng nút Approve và chạy hoàn tất sau khi bấm.

### FE-P6 — Notification Center, Global SSE & Cấu hình Kênh Slack / Email (4–5 ngày · khớp BE P6)

| # | Task |
| :--- | :--- |
| 6.1 | `GlobalNotificationListener` mount ở `(portal)/layout.tsx` kết nối `/api/v1/notifications/stream` + badge unread trên Sidebar + toast cho Approval/High-priority |
| 6.2 | Trang `/notifications` (`NotificationsCenterView`): lọc unread/agent/kind, mark read/read-all, nhúng `PendingCallDecisionCard` tại chỗ, form **Quick Reply** đẩy tin trả lời về đúng session |
| 6.3 | Hoàn thiện **Tab `Outbox & Channels`**: form cấu hình **Slack** (`IncomingWebhook` / `BotToken`) và **Email (SMTP)** tích hợp `CredentialSelectField`, nút `Send Test`, và bảng nhật ký `OutboxDeliveries` |
| 6.4 | Thêm widget **Always-On Fleet Summary** lên trang chủ `/` |

**DoD:** Agent gửi tin outbox → badge Sidebar tăng ngay lập tức không cần F5; trả lời từ `/notifications` đánh thức agent trong đúng session; cấu hình Slack và Email bấm `Send Test` báo thành công.

**Tổng ước tính Frontend:** ~3.5–4.5 tuần cho 1 frontend developer (chạy gối đầu ngay sau từng phase backend).

---

## 11. Kế hoạch kiểm thử & nghiệm thu

1. **Kiểm tra tĩnh bắt buộc ở mọi PR:**
   - `npm run api:gen-types` (không còn diff với OpenAPI backend)
   - `npm run typecheck` (`tsc --noEmit` 0 lỗi)
   - `npm run lint` & `npm run build` (Next.js production build thành công)
2. **Kịch bản nghiệm thu E2E trọng yếu:**
   - **Chu kỳ Wake-Sleep:** Tạo agent → đặt schedule hoặc bắn webhook → quan sát trạng thái chuyển `Sleeping → Running → Sleeping` và kết quả xuất hiện ở `/notifications` qua SSE.
   - **Deferred Approval & Deep-Link:** Mở trực tiếp URL `/always-on-agents/{id}?tab=approvals&callId={callId}` (như link từ Slack/Email) → card được highlight → bấm Approve → session resume và hoàn tất.
   - **Khả năng chịu lỗi mất kết nối / restart backend:** Tắt backend 15s rồi bật lại trong lúc tab trình duyệt đang mở → chỉ báo SSE chuyển `RECONNECTING...` rồi tự về `LIVE` và tự refetch danh sách pending approvals + workflow HITL.
   - **Xung đột Memory (`409`):** Mở `/memories/instructions.md` ở 2 tab, lưu ở tab 1 rồi lưu ở tab 2 → tab 2 hiện modal xử lý xung đột thay vì ghi đè âm thầm.
   - **Bảo mật Secret:** Kiểm tra DevTools Network & React State ở `/credentials` và tab `Channels` — không có response nào chứa giá trị secret gốc (chỉ có `last4`).

---

## 12. Rủi ro & ngoài phạm vi

### Rủi ro & Giảm thiểu
- **Giới hạn số kết nối HTTP/1.1 khi mở nhiều SSE cùng lúc:** Trình duyệt giới hạn ~6 kết nối HTTP/1.1 trên cùng origin `http://localhost:5080`. Giảm thiểu: chỉ duy trì **1** kết nối SSE toàn cục (`/api/v1/notifications/stream`) cho toàn bộ portal; stream chi tiết run (`/runs/{runId}/stream`) chỉ mở khi người dùng thực sự bấm xem 1 run đang ở trạng thái `Running` và đóng ngay khi rời drawer/tab.
- **Lệch múi giờ khi đặt lịch Cron:** Luôn hiển thị song song giờ theo `TimeZone` của timer và giờ local của trình duyệt trong kết quả `preview-cron`.

### Ngoài phạm vi giai đoạn này
- Đa ngôn ngữ (i18n): giữ nguyên tiếng Anh cho toàn bộ UI copy để đồng nhất với các trang hiện có của `agent-workflow-portal` (theo `PRODUCT.md`).
- Kéo-thả biểu đồ DAG cho bên trong Always-On Agent (Always-On Agent dùng vòng lặp tự chủ; khi cần chạy DAG thì gọi sang Workflow hiện có qua tool `run_workflow`).
- Push notification cấp hệ điều hành (Web Push Service Worker) khi đã đóng hẳn trình duyệt — việc nhận tin khi đóng trình duyệt do hai kênh **Slack** và **Email** đảm nhiệm.
