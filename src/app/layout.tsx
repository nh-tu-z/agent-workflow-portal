import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppProviders } from "@/shared/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent Workflow Portal — Multi-Agent DAG Orchestrator",
  description:
    "Modern Next.js App Router Portal for designing, orchestrating, and monitoring AI Agent Workflows.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
