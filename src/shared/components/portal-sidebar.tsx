"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  ChevronRight,
  FolderKanban,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  ShieldAlert,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";

const navItems = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Workspace",
    href: "/workspaces",
    icon: FolderKanban,
  },
  {
    label: "AI Agents",
    href: "/agents",
    icon: Bot,
  },
  {
    label: "AI Agent Config",
    href: "/agent-config",
    icon: PlugZap,
  },
  {
    label: "MCP & Tool Registry",
    href: "/tools",
    icon: Wrench,
  },
  {
    label: "Workflows & Studio",
    href: "/workflows",
    icon: GitBranch,
  },
  {
    label: "Execution Runs",
    href: "/executions",
    icon: Activity,
  },
  {
    label: "FAQ",
    href: "/faq",
    icon: HelpCircle,
  },
];

export function PortalSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const renderSidebarContent = (collapsed: boolean) => (
    <div
      className={cn(
        "flex h-full flex-col border-r border-term-border bg-term-void text-term-text transition-[width] duration-200 ease-in-out",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex items-center border-b border-term-border py-4",
          collapsed ? "justify-center px-2" : "justify-between gap-3 px-4"
        )}
      >
        {!collapsed && (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-semibold tracking-tight text-term-bright">
                Agent Orchestrator
              </p>
              <p className="font-mono text-xs text-term-muted">
                portal://v1.0
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-term-muted transition-colors hover:bg-term-surface hover:text-term-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor lg:inline-flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-term-muted transition-colors hover:bg-term-surface hover:text-term-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav
        aria-label="Primary navigation"
        className={cn(
          "flex-1 space-y-1 overflow-y-auto py-4",
          collapsed ? "px-2" : "px-3"
        )}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-md py-2 font-mono text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor",
                collapsed
                  ? "justify-center px-2"
                  : "justify-between gap-2 px-3",
                isActive
                  ? "border border-emerald-500/35 bg-emerald-500/12 text-phosphor-bright"
                  : "border border-transparent text-term-muted hover:border-term-border hover:bg-term-surface hover:text-term-text"
              )}
            >
              <span
                className={cn(
                  "flex min-w-0 items-center",
                  collapsed ? "justify-center" : "gap-2.5"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && isActive && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-phosphor" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className={cn("border-t border-term-border", collapsed ? "p-2" : "p-4")}>
        {collapsed ? (
          <div
            title="AUTH_MODE: SEAM — Phase 001 runs without authentication. Auth interceptor seam ready."
            className="flex h-10 w-full items-center justify-center rounded-md border border-yellow-400/25 bg-yellow-400/5 text-yellow-300"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
          </div>
        ) : (
          <div className="rounded-md border border-yellow-400/25 bg-yellow-400/5 p-3">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-yellow-300">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>AUTH_MODE: SEAM</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-term-muted">
              Phase 001 runs without authentication. Auth interceptor seam ready.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / tablet compact top navigation bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-term-border bg-term-void px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 text-phosphor-bright">
            <Terminal className="h-4 w-4" />
          </div>
          <span className="font-mono text-sm font-semibold tracking-tight text-term-bright">
            Agent Orchestrator
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center gap-2 rounded-md border border-term-control bg-term-surface px-3 py-1.5 font-mono text-xs font-medium text-term-text transition-colors hover:border-phosphor/50 hover:text-term-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor"
        >
          <Menu className="h-4 w-4" />
          <span>MENU</span>
        </button>
      </header>

      {/* Desktop persistent sidebar */}
      <aside className="hidden h-screen shrink-0 lg:block">
        {renderSidebarContent(isCollapsed)}
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-term-void/85"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">
            {renderSidebarContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
