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
            navigator.clipboard?.writeText(value).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="cut-sm flex w-full items-center justify-between gap-3 bg-night-950 px-4 py-3 font-mono text-sm text-ice-300 ring-1 ring-inset ring-night-600 transition-colors hover:text-flare-400 hover:ring-flare-500"
        >
          {value}
          <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={8} className="z-50 bg-flare-500 px-2.5 py-1 font-mono text-xs text-night-950">
          {copied ? "Скопировано" : "Скопировать IP"}
          <Tooltip.Arrow className="fill-flare-500" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function Radar({ online }: { online: boolean | null }) {
  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-night-600 bg-night-950">
      <div className="absolute inset-3 rounded-full border border-night-600" />
      <div className="absolute inset-6 rounded-full border border-night-600" />
      <div className="absolute left-1/2 top-0 h-full w-px bg-night-600" />
      <div className="absolute left-0 top-1/2 h-px w-full bg-night-600" />
      <div className={clsx("absolute inset-0 animate-sweep", online === false && "opacity-30")}
        style={{ background: `conic-gradient(from 0deg, transparent 0deg, ${online ? "rgba(95,240,176,.45)" : "rgba(255,90,31,.45)"} 40deg, transparent 60deg)` }} />
      <span className={clsx("absolute left-[62%] top-[30%] h-1.5 w-1.5 rounded-full", online ? "animate-pulse2 bg-signal-400" : "bg-flare-500")} />
    </div>
  );
}

export function ServerList({ servers }: { servers: Server[] }) {
  const status = useServerStatus(servers);
  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {servers.map((s, idx) => {
          const st = status[s.id];
          const known = st?.known;
          const players = known ? st.players : null;
          const max = st?.maxPlayers ?? s.maxPlayers;
          const filled = players != null ? Math.round((players / max) * 24) : 0;
          return (
            <article key={s.id} className="panel brackets group flex flex-col overflow-hidden p-6 transition-colors hover:border-flare-500/50">
              <span aria-hidden className="text-outline pointer-events-none absolute -bottom-6 -right-2 select-none font-display text-8xl font-black uppercase opacity-40 transition-opacity group-hover:opacity-90">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="relative flex items-start gap-5">
                <Radar online={known ? st.online : null} />
                <div className="min-w-0">
                  <p className={clsx("hud flex items-center gap-2", known && st.online ? "text-signal-400" : known ? "text-flare-400" : "")}>
                    {!st ? "Сканирование…" : known ? (st.online ? "В сети" : "Не в сети") : "Нет сигнала"}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-tight text-ice-50">{s.map}</h3>
                  <p className="mt-1 text-sm text-ice-500">{s.mode}</p>
                </div>
              </div>
              <p className="hud relative mt-6 truncate text-ice-300">{s.name}</p>
              <div className="relative mt-5">
                <div className="hud mb-2 flex justify-between">
                  <span>Игроки</span>
                  <span className="tabular-nums text-ice-100">{players ?? "—"} / {max}</span>
                </div>
                <div className="flex gap-[3px]" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={players ?? 0} aria-label="Заполненность сервера">
                  {Array.from({ length: 24 }, (_, i) => (
                    <span key={i} className={clsx("h-3 flex-1", i < filled ? (i > 19 ? "bg-flare-500" : "bg-signal-400") : "bg-night-700")} />
                  ))}
                </div>
              </div>
              <div className="relative mt-6"><CopyIp value={`${s.ip}:${s.port}`} /></div>
            </article>
          );
        })}
      </div>
    </Tooltip.Provider>
  );
}
