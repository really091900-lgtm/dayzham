"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { Icon } from "./Icon";
import type { FaqItem } from "@/lib/types";

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root type="single" collapsible className="divide-y divide-ink-700 rounded-sm border border-ink-700 bg-ink-800/50">
      {items.map((it, i) => (
        <Accordion.Item key={i} value={`q${i}`}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg uppercase tracking-wide hover:text-moss-400">
              {it.q}
              <Icon name="chevron" className="h-5 w-5 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="px-6 pb-5 text-bone-300">{it.a}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
