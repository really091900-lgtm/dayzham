"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { Icon } from "./Icon";
import type { FaqItem } from "@/lib/types";

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root type="single" collapsible defaultValue="q0" className="border-t border-night-700">
      {items.map((it, i) => (
        <Accordion.Item key={i} value={`q${i}`} className="border-b border-night-700">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center gap-6 py-7 text-left">
              <span className="hud w-8 shrink-0 group-data-[state=open]:text-flare-400">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-display text-lg font-semibold uppercase text-ice-100 transition-colors group-hover:text-ice-50 md:text-xl">{it.q}</span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-night-600 transition-all group-hover:ring-flare-500 group-data-[state=open]:rotate-45 group-data-[state=open]:bg-flare-500 group-data-[state=open]:text-white group-data-[state=open]:ring-flare-500">
                <Icon name="plus" className="h-4 w-4" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden pb-7 pl-14 pr-16 text-lg leading-relaxed text-ice-300">{it.a}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
