"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  HelpCircle,
} from "lucide-react";
import { FAQ_ITEMS, type FaqItem } from "../data/faq-items";
import { Badge, Button, Card } from "@/shared/ui/primitives";
import { cn } from "@/shared/lib/utils";

interface FaqSectionProps {
  items?: FaqItem[];
  showPageHeader?: boolean;
  showViewAllLink?: boolean;
}

export function FaqSection({
  items = FAQ_ITEMS,
  showPageHeader = false,
  showViewAllLink = false,
}: FaqSectionProps) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-label="Frequently Asked Questions" className="space-y-6">
      {showPageHeader && (
        <header className="border-b border-term-border pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-term-bright">
              Frequently Asked Questions (FAQ)
            </h1>
            <Badge variant="info">{items.length} ENTRIES</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-term-muted">
            Common questions, troubleshooting guides, and operational notes for
            the Agent Workflow Orchestrator Portal.
          </p>
        </header>
      )}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-term-border pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-phosphor-bright">
              <HelpCircle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-mono text-sm font-semibold text-term-bright">
                Knowledge Base &amp; FAQ
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={items.length > 0 ? "success" : "default"}>
              {items.length > 0
                ? `${items.length} QUESTIONS`
                : "RESERVED_FOR_FUTURE"}
            </Badge>
            {showViewAllLink && (
              <Link href="/faq">
                <Button variant="ghost" size="sm">
                  <span>Open FAQ</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-term-border bg-term-void/60 px-6 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-term-control bg-term-elevated text-term-muted">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-mono text-sm font-semibold text-term-bright">
              No FAQ Entries Published Yet
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-term-muted">
              This FAQ section is reserved for future questions and operational
              documentation. Add entries in{" "}
              <code className="rounded-sm border border-term-border bg-term-void px-1.5 py-0.5 font-mono text-xs text-phosphor-bright">
                src/features/faq/data/faq-items.ts
              </code>{" "}
              when ready.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-term-border">
            {items.map((item) => {
              const isOpen = Boolean(openIds[item.id]);
              return (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 text-left font-mono text-xs font-semibold text-term-bright transition-colors hover:text-phosphor-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-phosphor"
                  >
                    <span className="flex items-center gap-2">
                      {item.category && (
                        <Badge variant="info">{item.category}</Badge>
                      )}
                      <span>{item.question}</span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-term-muted transition-transform duration-150",
                        isOpen && "rotate-180 text-phosphor-bright"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-term-muted">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}
