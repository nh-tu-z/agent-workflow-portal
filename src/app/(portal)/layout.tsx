import type { ReactNode } from "react";
import { PortalSidebar } from "@/shared/components/portal-sidebar";

export default function PortalGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      <PortalSidebar />
      <main className="flex-1 overflow-y-auto px-8 py-7">{children}</main>
    </div>
  );
}
