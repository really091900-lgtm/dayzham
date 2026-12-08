"use client";
import * as Tooltip from "@radix-ui/react-tooltip";
import clsx from "clsx";
import { useState } from "react";
import { Icon } from "./Icon";
import { LinkButton } from "./ui/Button";
import { config } from "@/lib/config";
import { useServerStatus, type ServerStatus } from "@/lib/status";
import type { Server } from "@/lib/types";

function CopyIp({ value, big }: { value: string; big?: boolean }) {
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
          className={clsx("group/ip flex w-full items-center justify-between gap-3 rounded-xl bg-night-950 font-mono text-ice-300 ring-1 ring-inset ring-night-600 transition-all hover:text-ice-50 hover:ring-flare-500",
            big ? "px-5 py-4 text-base" : "px-4 py-3 text-sm")}
        >
          <span><span className="hud mr-3 hidden sm:inline">IP</span>{value}</span>
          <span className={clsx("flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors", copied ? "bg-signal-500/20 text-signal-400" : "bg-night-800 group-hover/ip:bg-flare-500 group-hover/ip:text-white")}>
            <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />{copied ? "Готово" : "Копировать"}
          </span>
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={8} className="z-50 rounded-md bg-flare-500 px-2.5 py-1 font-mono text-xs text-white">
          {copied ? "Скопировано" : "Скопировать IP"}
          <Tooltip.Arrow className="fill-flare-500" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function Radar({ online, size = "h-20 w-20" }: { online: boolean | null; size?: string }) {
  const c = online === false ? "229,32,43" : "95,240,176";
  return (
    <div className={clsx("relative shrink-0 overflow-hidden rounded-full border border-night-600 bg-night-950", size)}>
      {[12, 26, 40].map((p) => <div key={p} className="absolute rounded-full border border-night-600/80" style={{ inset: `${p}%` }} />)}
      <div className="absolute left-1/2 top-0 h-full w-px bg-night-600/80" />
      <div className="absolute left-0 top-1/2 h-px w-full bg-night-600/80" />
      <div className="absolute inset-0 animate-sweep" style={{ background: `conic-gradient(from 0deg, transparent 0deg, rgba(${c},.5) 50deg, transparent 70deg)` }} />
      <span className="absolute left-[64%] top-[28%] h-2 w-2 animate-pulse2 rounded-full" style={{ background: `rgb(${c})`, boxShadow: `0 0 12px rgb(${c})` }} />
      <span className="absolute left-[30%] top-[62%] h-1.5 w-1.5 animate-pulse2 rounded-full [animation-delay:.6s]" style={{ background: `rgb(${c})` }} />
    </div>
  );
}

const statusText = (st?: ServerStatus) => (!st ? "Сканирование…" : st.known ? (st.online ? "В сети" : "Не в сети") : "Нет сигнала");
const statusColor = (st?: ServerStatus) => (st?.known && st.online ? "text-signal-400" : st?.known ? "text-flare-400" : "");

function Meter({ players, max, segments = 30 }: { players: number | null; max: number; segments?: number }) {
  const filled = players != null ? Math.round((players / max) * segments) : 0;
  return (
    <div>
      <div className="hud mb-2 flex justify-between">
        <span>Игроки онлайн</span>
        <span className="tabular-nums text-ice-100">{players ?? "—"} / {max}</span>
      </div>
      <div className="flex gap-[3px]" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={players ?? 0} aria-label="Заполненность сервера">
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} className={clsx("h-3 flex-1 rounded-sm transition-colors duration-700", i < filled ? (i > segments * 0.8 ? "bg-flare-500" : "bg-signal-400") : "bg-night-700")} style={{ transitionDelay: `${i * 25}ms` }} />
        ))}
      </div>
    </div>
  );
}

/** Один сервер — большая карточка. Несколько — сетка. */
export function ServerList({ servers }: { servers: Server[] }) {
  const status = useServerStatus(servers);

  if (servers.length === 1) {
    const s = servers[0], st = status[s.id];
    return (
      <Tooltip.Provider delayDuration={200}>
        <article className="panel card-fx group relative overflow-hidden">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-flare-500/10 blur-3xl transition-colors duration-700 group-hover:bg-flare-500/20" />
          <span aria-hidden className="text-outline pointer-events-none absolute -bottom-10 right-4 select-none font-display text-[9rem] font-black uppercase leading-none md:text-[13rem]">{s.map}</span>
          <div className="relative grid gap-10 p-7 md:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="min-w-0">
              <p className={clsx("hud flex items-center gap-2", statusColor(st))}>
                <span className={clsx("h-2 w-2 rounded-full", st?.known && st.online ? "animate-pulse2 bg-signal-400" : "bg-ice-500")} />
                {statusText(st)}
              </p>
              <h3 className="mt-4 font-display text-4xl font-black uppercase leading-none text-ice-50 md:text-6xl">{s.map}</h3>
              <p className="mt-3 text-lg text-ice-300">{s.mode}</p>
              <p className="hud mt-2 truncate">{s.name}</p>
              <div className="mt-8 max-w-xl"><Meter players={st?.known ? st.players : null} max={st?.maxPlayers ?? s.maxPlayers} /></div>
              <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-[1fr_auto]">
                <CopyIp value={`${s.ip}:${s.port}`} big />
                <LinkButton href={config.launcherUrl} external className="py-4">{config.hasLauncher ? "Скачать лаунчер" : "Лаунчер в Discord"}</LinkButton>
              </div>
            </div>
            <div className="hidden lg:block"><Radar online={st?.known ? st.online : null} size="h-64 w-64" /></div>
          </div>
        </article>
      </Tooltip.Provider>
    );
  }

  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {servers.map((s) => {
          const st = status[s.id];
          return (
            <article key={s.id} className="panel card-fx flex flex-col p-6">
              <div className="flex items-start gap-5">
                <Radar online={st?.known ? st.online : null} />
                <div className="min-w-0">
                  <p className={clsx("hud", statusColor(st))}>{statusText(st)}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-tight text-ice-50">{s.map}</h3>
                  <p className="mt-1 text-sm text-ice-500">{s.mode}</p>
                </div>
              </div>
              <div className="mt-6"><Meter players={st?.known ? st.players : null} max={st?.maxPlayers ?? s.maxPlayers} segments={24} /></div>
              <div className="mt-6"><CopyIp value={`${s.ip}:${s.port}`} /></div>
            </article>
          );
        })}
      </div>
    </Tooltip.Provider>
  );
}
