import type { ReactNode } from "react";
import { PortalSidebar } from "@/shared/components/portal-sidebar";

export default function PortalGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-term-bg lg:flex-row">
      <PortalSidebar />
      <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
