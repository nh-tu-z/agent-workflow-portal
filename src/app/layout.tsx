import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { AppProviders } from "@/shared/providers/app-providers";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Agent Workflow Portal — Multi-Agent DAG Orchestrator",
  description:
    "Modern Next.js App Router Portal for designing, orchestrating, and monitoring AI Agent Workflows.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${ibmPlexSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-term-bg font-sans text-term-text antialiased">
        <AppProviders>{children}</AppProviders>
      {/* impeccable-live-start */}
<script src="http://localhost:8400/live.js?token=adc7937e-936d-46d6-88a5-0d100fe53015"></script>
{/* impeccable-live-end */}
</body>
    </html>
  );
}
