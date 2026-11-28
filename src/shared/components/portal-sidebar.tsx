"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  Cpu,
  GitBranch,
  LayoutDashboard,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";

const navItems = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "AI Agents",
    href: "/agents",
    icon: Bot,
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
];

export function PortalSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950/90 text-slate-200">
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/40">
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight text-white">
            Agent Orchestrator
          </p>
          <p className="text-xs text-slate-400">Workflow Portal v1.0</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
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
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/30"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Auth Mode: Seam Active</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Phase 001 runs without authentication. Auth interceptor seam ready.
          </p>
        </div>
      </div>
    </aside>
  );
}
