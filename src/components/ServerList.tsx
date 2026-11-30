"use client";
import * as Tooltip from "@radix-ui/react-tooltip";
import clsx from "clsx";
import { useState } from "react";
import { Icon } from "./Icon";
import { useServerStatus } from "@/lib/status";
import type { Server } from "@/lib/types";

function CopyIp({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Tooltip.Root open={copied || undefined}>
      <Tooltip.Trigger asChild>
        <button
          onClick={() => {
            navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-2 rounded-sm border border-ink-600 bg-ink-950 px-3 py-1.5 font-mono text-xs text-bone-300 hover:border-moss-500 hover:text-moss-400"
        >
          {value} <Icon name={copied ? "check" : "copy"} className="h-3.5 w-3.5" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={6} className="z-50 rounded-sm bg-moss-500 px-2 py-1 text-xs text-ink-950">
          {copied ? "Скопировано!" : "Скопировать IP"}
          <Tooltip.Arrow className="fill-moss-500" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function ServerList({ servers }: { servers: Server[] }) {
  const status = useServerStatus(servers);
  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="grid gap-4">
        {servers.map((s) => {
          const st = status[s.id];
          const players = st?.known ? st.players : null;
          const max = st?.maxPlayers ?? s.maxPlayers;
          const pct = players != null ? Math.min(100, (players / max) * 100) : 0;
          return (
            <div key={s.id} className="group relative overflow-hidden rounded-sm border border-ink-700 bg-ink-800/70 p-5 transition-colors hover:border-moss-600">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={clsx("h-2.5 w-2.5 rounded-full", !st ? "bg-bone-500" : st.known && st.online ? "bg-moss-400 animate-flicker" : st.known ? "bg-blood-500" : "bg-bone-500")} />
                    <span className="text-xs uppercase tracking-widest text-bone-500">
                      {!st ? "Проверка…" : st.known ? (st.online ? "Онлайн" : "Оффлайн") : "Статус недоступен"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-xl uppercase text-bone-100">{s.name}</h3>
                  <p className="text-sm text-bone-500">{s.map} · {s.mode}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                  <div className="w-40">
                    <div className="mb-1 flex justify-between text-xs text-bone-500">
                      <span>Игроки</span>
                      <span className="text-bone-100">{players ?? "—"} / {max}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink-950">
                      <div className="h-full bg-moss-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <CopyIp value={`${s.ip}:${s.port}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Tooltip.Provider>
  );
}
