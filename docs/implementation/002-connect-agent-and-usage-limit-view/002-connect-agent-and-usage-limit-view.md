# Implementation Plan 002: AI Agent Account Connection Config & Antigravity Usage Limit View (Frontend Scope)

> **Repository**: `agent-workflow-portal` (Next.js App Router Frontend)  
> **Feature ID**: `002-connect-agent-and-usage-limit-view`  
> **Architecture**: Pragmatic Feature-Sliced / Bulletproof React (`app -> features -> shared`) + TanStack Query v5  
> **Backend API Dependency**: `agent-workflow-orchestrator` (`/api/v1/agent-configs/*`)  
> **Companion Backend Plan**: `d:/agent-workflow-orchestrator/docs/implementation/002-connect-agent-and-usage-limit-view.md`

---

## 1. Tổng Quan Yêu Cầu & Phạm Vi (Frontend Scope)

### 1.1. Mục tiêu giao diện & trải nghiệm người dùng (UI/UX)
1. **Tab / Trang Cấu Hình Kết Nối AI Agent (`AI Agent Config`)**:
   - Bổ sung mục điều hướng **"AI Agent Config"** (hoặc tab cấu hình trong trang AI Agents / Sidebar) để người dùng quản lý kết nối tài khoản AI Agent.
   - Hiển thị danh sách 5 loại AI Agent Provider dưới dạng các thẻ lựa chọn (Provider Selector Cards):
     1. **Google Antigravity** (`Antigravity`) — **Supported** (Cho phép chọn, cấu hình chi tiết, lưu và Test Connection).
     2. **Anthropic Claude** (`Claude`) — Badge *"Coming Soon / Researching"* (Disabled).
     3. **Cursor AI** (`Cursor`) — Badge *"Coming Soon / Researching"* (Disabled).
     4. **GitHub Copilot** (`GitHubCopilot`) — Badge *"Coming Soon / Researching"* (Disabled).
     5. **OpenAI Codex** (`Codex`) — Badge *"Coming Soon / Researching"* (Disabled).
   - **Giới hạn 1 tài khoản AI Agent tại 1 thời điểm**:
     - Giao diện thể hiện rõ trạng thái **Single Active AI Agent Account**. Người dùng có thể Tạo mới (nếu chưa có), Cập nhật cấu hình hiện tại, hoặc Xóa kết nối để cấu hình lại.
2. **Form Cấu Hình Antigravity & Nút `Test Connection`**:
   - Hỗ trợ 3 chế độ kết nối (`CredentialSource`):
     - **`AutoLocalDetect` (Khuyên dùng)**: Tự động phát hiện phiên đăng nhập Antigravity trên máy từ `%APPDATA%\Antigravity\User\globalStorage\state.vscdb` hoặc `~/.gemini/antigravity-cli/`.
     - **`CustomLocalFile`**: Nhập đường dẫn tùy chỉnh tới file `state.vscdb` hoặc `oauth_creds.json`.
     - **`ManualToken`**: Nhập trực tiếp `AccessToken` (`ya29...`) và/hoặc `RefreshToken` (`1//...`), kèm tùy chọn `GcpProjectId` (mặc định `"aicode-consumers"`) và `UserAgentHeader` (mặc định `"antigravity/hub/2.24.0"`).
   - **Nút `Test Connection`**:
     - Cho phép bấm kiểm tra kết nối ngay trên giao diện (cả trước khi lưu hoặc sau khi lưu).
     - Hiển thị trạng thái trực quan: Đang kiểm tra (Spinner) $\rightarrow$ **Kết nối thành công (`Connected`)** kèm đường dẫn nguồn token tìm thấy và danh sách nhanh số lượng models khả dụng, hoặc **Kết nối thất bại (`Failed`)** kèm nguyên nhân lỗi chi tiết.
3. **Hiển Thị Usage Limit Trên Khung `Overview` (`/`)**:
   - Khi tài khoản AI Agent (Antigravity) đã kết nối thành công (`ConnectionStatus === "Connected"`), tại màn hình **Overview Dashboard (`src/app/(portal)/page.tsx`)** sẽ hiển thị khung **AI Agent Usage & Quota Limits**:
     - Thông tin tài khoản đang kết nối (Provider: **Google Antigravity**, Nguồn token, Thời điểm cập nhật gần nhất, nút **Refresh Quota**).
     - Danh sách hạn mức (Usage Limit / Quota) của từng model trả về từ `cloudcode-pa.googleapis.com/v1internal:fetchAvailableModels` (ví dụ: `Gemini 2.5 Pro`, `Claude 3.7 Sonnet`, `Gemini 2.5 Flash`,...):
       - Thanh tiến trình (Progress Bar) hiển thị **% Quota còn lại (`remainingPercentage`)** với mã màu trực quan:
         - Xanh lá (`>= 50%`): Dồi dào.
         - Vàng cam (`15% - 49%`): Sắp cạn.
         - Đỏ (`0%` / `isExhausted: true`): Đã hết hạn mức (Exhausted).
       - Thời gian làm mới hạn mức (**Reset Time** — hiển thị cả giờ địa phương và đếm ngược tương đối, ví dụ: *"Resets in 2h 15m"*).
   - Nếu chưa cấu hình hoặc kết nối chưa thành công, khung trên trang Overview sẽ hiển thị Empty/Prompt Card với nút dẫn thẳng tới tab **AI Agent Config** để thiết lập kết nối.

---

## 2. Kiến Trúc & Tổ Chức Thư Mục Theo Feature-Sliced Design

Tuân thủ nghiêm ngặt quy tắc kiến trúc một chiều (`src/app -> src/features -> src/shared`) đã thiết lập ở Phase 001:

```mermaid
flowchart TD
    subgraph AppLayer["src/app/(portal)"]
        OverviewPage["page.tsx (Overview Dashboard)"]
        AgentsPage["agents/page.tsx (Tabs: Agent Registry | AI Agent Connection Config)"]
        AgentConfigRoute["agent-config/page.tsx (Dedicated Sidebar Route / Tab)"]
    end

    subgraph FeatureLayer["src/features/agent-config"]
        ConfigQueries["api/agent-config-queries.ts<br/>(TanStack Query Keys, CRUD, Test Connection, Usage Hook)"]
        ConfigView["components/agent-connection-config-view.tsx<br/>(Provider Selector, Antigravity Config Form, Test Connection UI)"]
        UsageWidget["components/active-agent-usage-overview-card.tsx<br/>(Overview Usage Limit & Model Quota Progress Grid)"]
    end

    subgraph SharedLayer["src/shared"]
        Schema["api/schema.d.ts (DTO Contracts)"]
        ApiClient["api/client.ts (REST Fetcher & ProblemDetails)"]
        Sidebar["components/portal-sidebar.tsx"]
        Primitives["ui/primitives.tsx"]
    end

    OverviewPage --> UsageWidget
    AgentsPage --> ConfigView
    AgentConfigRoute --> ConfigView
    ConfigView --> ConfigQueries
    UsageWidget --> ConfigQueries
    ConfigQueries --> ApiClient
    ConfigQueries --> Schema
```

### Danh sách các file sẽ tạo mới hoặc cập nhật tại `agent-workflow-portal`

```text
agent-workflow-portal/
└── src/
    ├── shared/
    │   ├── api/
    │   │   └── schema.d.ts                                      # [MODIFY] Bổ sung DTOs cho AgentConnectionConfig, TestResult & UsageSummary
    │   └── components/
    │       └── portal-sidebar.tsx                               # [MODIFY] Thêm mục điều hướng "AI Agent Config" (hoặc tích hợp tab)
    │
    ├── features/
    │   └── agent-config/                                        # [NEW] Feature Slice quản lý kết nối tài khoản AI Agent & Usage Limit
    │       ├── api/
    │       │   └── agent-config-queries.ts                      # [NEW] Query Key Factory + Queries & Mutations (CRUD, Test, Usage)
    │       └── components/
    │           ├── provider-selector-grid.tsx                   # [NEW] Lưới chọn 5 providers (Antigravity active; Claude/Cursor/Copilot/Codex disabled)
    │           ├── agent-connection-config-view.tsx             # [NEW] Giao diện CRUD cấu hình + nút Test Connection + kết quả kiểm tra
    │           └── active-agent-usage-overview-card.tsx         # [NEW] Khung hiển thị Usage Limit & Quota từng model trên trang Overview
    │
    └── app/
        └── (portal)/
            ├── page.tsx                                         # [MODIFY] Nhúng <ActiveAgentUsageOverviewCard /> vào khung Overview
            ├── agent-config/
            │   └── page.tsx                                     # [NEW] Trang "/agent-config" cho tab cấu hình kết nối AI Agent trên Sidebar
            └── agents/
                └── page.tsx                                     # [MODIFY] Bổ sung Tab chuyển đổi giữa "Specialist Personas" và "Account Connection Config"
```

---

## 3. Thiết Kế Chi Tiết Từng Thành Phần (Component & API Design)

### 3.1. TypeScript Contracts (`src/shared/api/schema.d.ts`)

Bổ sung các kiểu dữ liệu đồng bộ 1-1 với `.NET Orchestrator.Api`:

```typescript
export type AiAgentProviderType =
  | "Antigravity"
  | "Claude"
  | "Cursor"
  | "GitHubCopilot"
  | "Codex";

export type CredentialSourceType =
  | "AutoLocalDetect"
  | "CustomLocalFile"
  | "ManualToken";

export type AgentConnectionStatus =
  | "Untested"
  | "Connected"
  | "Failed"
  | "TokenExpired";

export interface AgentProviderMetadataDto {
  providerType: AiAgentProviderType;
  displayName: string;
  vendor: string;
  description: string;
  isSupported: boolean;
  statusBadge: string;
}

export interface AgentConnectionConfigDto {
  id: string;
  displayName: string;
  providerType: AiAgentProviderType;
  credentialSource: CredentialSourceType;
  localCredentialPath?: string | null;
  hasAccessToken: boolean;
  maskedAccessToken?: string | null;
  hasRefreshToken: boolean;
  maskedRefreshToken?: string | null;
  accessTokenExpiryUtc?: string | null;
  oauthClientId?: string | null;
  gcpProjectId: string;
  userAgentHeader: string;
  connectionStatus: AgentConnectionStatus;
  lastTestedAtUtc?: string | null;
  lastErrorMessage?: string | null;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface UpsertAgentConnectionConfigRequest {
  displayName: string;
  providerType: AiAgentProviderType;
  credentialSource: CredentialSourceType;
  localCredentialPath?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  oauthClientId?: string | null;
  oauthClientSecret?: string | null;
  gcpProjectId?: string;
  userAgentHeader?: string;
}

export interface AgentModelQuotaDto {
  modelId: string;
  displayName: string;
  remainingFraction: number;     // 0.0 -> 1.0
  remainingPercentage: number;   // 0 -> 100
  isExhausted: boolean;
  resetTimeUtc?: string | null;
}

export interface AgentConnectionTestResultDto {
  isConnected: boolean;
  providerType: AiAgentProviderType;
  credentialSourceUsed: CredentialSourceType;
  detectedCredentialLocation?: string | null;
  message: string;
  testedAtUtc: string;
  modelsQuota: AgentModelQuotaDto[];
}

export interface AgentUsageSummaryDto {
  configId: string;
  displayName: string;
  providerType: AiAgentProviderType;
  connectionStatus: AgentConnectionStatus;
  lastSyncedAtUtc?: string | null;
  totalModelsCount: number;
  availableModelsCount: number;
  exhaustedModelsCount: number;
  averageRemainingPercentage: number;
  models: AgentModelQuotaDto[];
}
```

---

### 3.2. TanStack Query Hooks (`src/features/agent-config/api/agent-config-queries.ts`)

Thiết lập Query Key Factory `agentConfigKeys`:
```typescript
export const agentConfigKeys = {
  all: ["agent-configs"] as const,
  providers: () => [...agentConfigKeys.all, "providers"] as const,
  active: () => [...agentConfigKeys.all, "active"] as const,
  usage: () => [...agentConfigKeys.all, "active-usage"] as const,
};
```

Các Custom Hooks:
1. `useSupportedAgentProvidersQuery()`: Gọi `GET /api/v1/agent-configs/providers`.
2. `useActiveAgentConfigQuery()`: Gọi `GET /api/v1/agent-configs/active` để lấy cấu hình AI Agent duy nhất hiện tại.
3. `useCreateAgentConfigMutation()` & `useUpdateAgentConfigMutation()` & `useDeleteAgentConfigMutation()`:
   - Tự động invalidate `agentConfigKeys.active()` và `agentConfigKeys.usage()` khi thành công.
4. `useTestSavedAgentConnectionMutation()` & `useTestPreviewAgentConnectionMutation()`:
   - Gọi `POST /api/v1/agent-configs/{id}/test` hoặc `POST /api/v1/agent-configs/test-preview`.
   - Khi test thành công trên config đã lưu, tự động cập nhật cache của `agentConfigKeys.active()` và `agentConfigKeys.usage()` để trang Overview hiển thị ngay lập tức mà không cần chờ fetch lại.
5. `useActiveAgentUsageQuery(options?: { enabled?: boolean })`:
   - Gọi `GET /api/v1/agent-configs/active/usage`.
   - Cấu hình `staleTime: 2 * 60 * 1000` (2 phút) và `refetchInterval: 5 * 60 * 1000` (5 phút — tuân thủ khuyến nghị Polling Interval 5–15 phút tại mục 5.2 của tài liệu phân tích `001-antigravity-usage-checking.md` để không dính Rate Limit `429` của `cloudcode-pa.googleapis.com`).

---

### 3.3. Giao diện Tab Cấu Hình AI Agent (`AgentConnectionConfigView`)

Thiết kế gồm 3 khu vực rõ ràng:

#### Khu vực 1: Provider Selection Bar (5 Loại AI Agent)
- Hiển thị 5 thẻ (Cards) ngang:
  - **Antigravity** (Active / Selectable, có badge xanh `Supported`).
  - **Claude**, **Cursor**, **GitHub Copilot**, **Codex** (Có biểu tượng ổ khóa / badge `Researching`, `disabled`, khi hover hiển thị tooltip: *"Chỉ hỗ trợ Google Antigravity ở phiên bản hiện tại. Các provider khác sẽ được bổ sung sau."*).

#### Khu vực 2: Form Cấu Hình Chi Tiết Cho Antigravity (CRUD)
- **Display Name**: Tên kết nối (VD: `"Local Antigravity Pro Account"`).
- **Credential Source Selector** (3 Radio Tabs):
  1. **Auto-Detect Local App/CLI (`AutoLocalDetect`)**:
     - Hiển thị hộp thông tin giải thích: Hệ thống Backend sẽ tự động đọc OAuth token từ `%APPDATA%\Antigravity\User\globalStorage\state.vscdb` (chế độ Read-Only an toàn) hoặc `~/.gemini/antigravity-cli/`.
  2. **Custom Local File Path (`CustomLocalFile`)**:
     - Ô nhập `LocalCredentialPath` (VD: `C:\Users\...\state.vscdb` hoặc `~/.codexbar/antigravity/oauth_creds.json`).
  3. **Manual OAuth Tokens (`ManualToken`)**:
     - Ô nhập `AccessToken` (`ya29...` - kiểu password có nút ẩn/hiện).
     - Ô nhập `RefreshToken` (`1//...` - kiểu password) kèm `OAuthClientId` & `OAuthClientSecret` (tùy chọn để tự động gia hạn khi hết hạn 1 giờ).
- **Advanced Cloud Code Settings** (Collapsible / Mặc định chuẩn):
  - `GcpProjectId`: `"aicode-consumers"`
  - `UserAgentHeader`: `"antigravity/hub/2.24.0"`
- **Thanh Hành Động (Action Bar)**:
  - Nút **`Test Connection`** (Nổi bật với icon `PlugZap` / `CheckCircle2`): Kiểm tra ngay kết nối tới `cloudcode-pa.googleapis.com`.
  - Nút **`Save Configuration`** (Create / Update).
  - Nút **`Delete / Disconnect`** (Nếu đã có bản ghi cấu hình trong DB).

#### Khu vực 3: Kết Quả Kiểm Tra Kết Nối (`Connection Diagnostics Panel`)
- Hiển thị ngay bên dưới sau khi bấm **`Test Connection`**:
  - Badge trạng thái: `Connected` (Xanh lá) hoặc `Connection Failed` (Đỏ).
  - Nguồn token đã sử dụng (VD: `AutoLocalDetect -> %APPDATA%\Antigravity\User\globalStorage\state.vscdb`).
  - Bảng xem trước nhanh các model và phần trăm quota vừa lấy được từ lần test.

---

### 3.4. Khung Hiển Thị Usage Limit Trên Trang Overview (`ActiveAgentUsageOverviewCard`)

Đặt tại vị trí nổi bật trên trang **Overview (`src/app/(portal)/page.tsx`)** ngay dưới hàng KPI Metrics:

- **Trạng thái 1: Đã kết nối (`ConnectionStatus === "Connected"`)**:
  - **Header**:
    - Tiêu đề: **Active AI Agent Usage & Quota Limits**
    - Badge: `Google Antigravity • Connected`
    - Thống kê tổng quan: `Available Models: X / Y` | `Avg Remaining Quota: Z%` | `Last Checked: HH:mm:ss`
    - Nút **`Refresh Usage`** (gọi `?forceRefresh=true`) và nút **`Configure`** (dẫn tới `/agent-config`).
  - **Grid Danh Sách Model Quotas (`models`)**:
    - Mỗi model (VD: `Gemini 2.5 Pro`, `Claude 3.7 Sonnet`, `Gemini 2.5 Flash`,...) hiển thị trong một sub-card gồm:
      - Tên hiển thị (`displayName`) + mã model (`modelId`).
      - Badge phần trăm còn lại:
        - `> 50%`: Badge xanh lá (`85% Remaining`).
        - `1% - 50%`: Badge vàng (`25% Remaining`).
        - `0%` hoặc `isExhausted`: Badge đỏ (`0% • Quota Exhausted`).
      - Thanh Progress Bar mượt mà theo tỷ lệ `remainingPercentage`.
      - Dòng thông tin **Reset Time**: Hiển thị thời gian reset (`resetTimeUtc`) định dạng giờ địa phương kèm khoảng thời gian còn lại (VD: *"Resets at 10:00 AM (in 1h 45m)"*).

- **Trạng thái 2: Chưa cấu hình hoặc Kết nối lỗi**:
  - Hiển thị khung hướng dẫn rõ ràng: *"No Active AI Agent Account Connected"* (hoặc cảnh báo lỗi nếu token hết hạn), kèm nút **`Connect AI Agent Account`** chuyển thẳng tới `/agent-config`.

---

## 4. Kế Hoạch Triển Khai Từng Bước (Step-by-Step Implementation Tasks)

### Bước 1: Cập nhật Shared API Contracts (`src/shared/api/schema.d.ts`)
- [ ] Bổ sung đầy đủ các interfaces: `AiAgentProviderType`, `CredentialSourceType`, `AgentConnectionStatus`, `AgentProviderMetadataDto`, `AgentConnectionConfigDto`, `UpsertAgentConnectionConfigRequest`, `AgentModelQuotaDto`, `AgentConnectionTestResultDto`, `AgentUsageSummaryDto`.

### Bước 2: Xây dựng Tầng Data Fetching & Caching (`src/features/agent-config/api/`)
- [ ] Tạo `src/features/agent-config/api/agent-config-queries.ts`:
  - Khai báo `agentConfigKeys`.
  - Cài đặt các hooks CRUD (`useActiveAgentConfigQuery`, `useSaveAgentConfigMutation`, `useDeleteAgentConfigMutation`).
  - Cài đặt hooks `useTestAgentConnectionMutation` và `useActiveAgentUsageQuery` (kèm cơ chế fallback an toàn và tuân thủ chu kỳ polling 5 phút).

### Bước 3: Xây dựng Các UI Components Cho AI Agent Config & Usage View (`src/features/agent-config/components/`)
- [ ] Tạo `provider-selector-grid.tsx`: Hiển thị 5 loại AI Agent (`Antigravity`, `Claude`, `Cursor`, `GitHubCopilot`, `Codex`), chỉ cho phép chọn `Antigravity`.
- [ ] Tạo `agent-connection-config-view.tsx`: Form cấu hình kết nối, nút **Test Connection**, nút Lưu/Xóa và bảng kết quả kiểm tra kết nối trực tiếp.
- [ ] Tạo `active-agent-usage-overview-card.tsx`: Widget hiển thị Usage Limit chi tiết của từng model (Progress bar, `% remaining`, `isExhausted`, `resetTime`) để nhúng vào trang Overview.

### Bước 4: Tích hợp Vào Hệ Thống Routing, Sidebar & Trang Overview (`src/app/(portal)/`)
- [ ] Cập nhật `src/shared/components/portal-sidebar.tsx`: Thêm tab điều hướng **"AI Agent Config"** (`/agent-config`).
- [ ] Tạo trang `src/app/(portal)/agent-config/page.tsx` hiển thị `AgentConnectionConfigView`.
- [ ] Cập nhật trang `src/app/(portal)/agents/page.tsx` (hoặc `AgentsManagementView`): Thêm thanh chuyển tab nhanh sang tab **"Account Connection Config"** để người dùng dù vào từ Sidebar hay từ trang AI Agents đều thấy ngay tab cấu hình kết nối.
- [ ] Cập nhật trang Overview `src/app/(portal)/page.tsx`: Tích hợp `<ActiveAgentUsageOverviewCard />` để hiển thị Usage Limit ngay khi kết nối thành công.

### Bước 5: Kiểm Chứng Chất Lượng (Type-Check, Lint & Build)
- [ ] Chạy `npx tsc --noEmit` và `npm run build` tại `d:\agent-workflow-portal` để đảm bảo không có lỗi TypeScript hay lỗi ranh giới Server/Client Components.
