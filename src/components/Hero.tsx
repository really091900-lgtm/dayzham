"use client";
import { useEffect, useRef, useState } from "react";
import { contours, ridge, rng } from "@/lib/scene";
import { config } from "@/lib/config";
import { Icon } from "./Icon";
import { LinkButton } from "./ui/Button";
import type { Server, Site } from "@/lib/types";
import { useServerStatus } from "@/lib/status";

const W = 1600, H = 900;
const far = ridge(W, H, 560, 140, 7, 60);
const mid = ridge(W, H, 640, 110, 13, 45);
const lines = contours(1180, 380, 16, 34, 2);
// ели: силуэт на переднем плане
const r = rng(42);
const trees = Array.from({ length: 70 }, (_, i) => ({ x: i * 24 + r() * 16 - 8, h: 90 + r() * 150 }));
const flakes = Array.from({ length: 46 }, () => ({ l: r() * 100, d: 8 + r() * 14, delay: -r() * 20, s: 1 + r() * 2.2, o: 0.2 + r() * 0.5 }));

function Clock() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("ru-RU", { timeZone: "Europe/Moscow" }));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums text-ice-100">{t}</span>;
}

/** Настоящий статус сервера: зелёный — только если он реально в сети */
function ServerBadge({ servers }: { servers: Server[] }) {
  const all = useServerStatus(servers);
  const st = servers[0] ? all[servers[0].id] : undefined;
  if (st?.known && st.online)
    return <span className="flex items-center gap-2 text-signal-400"><span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-signal-400" />В сети · {st.players}/{st.maxPlayers}</span>;
  if (st?.known)
    return <span className="flex items-center gap-2 text-flare-400"><span className="h-1.5 w-1.5 rounded-full bg-flare-500" />Сервер недоступен</span>;
  return <span className="flex items-center gap-2 text-flare-400"><span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-flare-500" />Новый сервер</span>;
}

export function Hero({ site, servers }: { site: Site; servers: Server[] }) {
  const ref = useRef<HTMLElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      if (reticle.current) reticle.current.style.transform = `translate(${x}px, ${y}px)`;
      setPos({ x: (x / b.width - 0.5) * 2, y: (y / b.height - 0.5) * 2 });
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  const par = (k: number) => ({ transform: `translate3d(${pos.x * k}px, ${pos.y * k * 0.4}px, 0)` });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] cursor-crosshair flex-col overflow-hidden bg-night-950">
      {/* небо */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_72%_30%,#1d2c3b_0%,#0b1016_55%,#06080b_100%)]" />
      {/* луна */}
      <div className="absolute -right-10 top-[7%] -z-10 h-28 w-28 opacity-70 md:right-[14%] md:top-[16%] md:opacity-90 rounded-full bg-[radial-gradient(circle_at_40%_40%,#f4f8fb,#b4c3d0_60%,#7a8a99)] shadow-[0_0_120px_40px_rgba(180,200,220,.18)] md:h-44 md:w-44" style={par(-6)} />
      {/* сцена */}
      <svg className="absolute inset-0 -z-10 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1016" stopOpacity="0" />
            <stop offset="1" stopColor="#0b1016" stopOpacity=".95" />
          </linearGradient>
          <linearGradient id="farG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24364a" />
            <stop offset="1" stopColor="#0f1720" />
          </linearGradient>
          <symbol id="pine" viewBox="0 0 20 100" preserveAspectRatio="none">
            <path d="M10 0L14 18H12L17 36H13L19 58H14L20 84H11V100H9V84H0L6 58H1L7 36H3L8 18H6Z" />
          </symbol>
        </defs>
        <g style={par(4)}>
          {lines.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={i === 6 ? "#e5202b" : "#b4c3d0"} strokeOpacity={i === 6 ? 0.45 : 0.07} strokeWidth="1"
              strokeDasharray={i === 6 ? "6 6" : undefined} />
          ))}
        </g>
        <path d={far} fill="url(#farG)" opacity=".85" style={par(8)} />
        <rect y="520" width={W} height="380" fill="url(#fog)" />
        <path d={mid} fill="#0d141b" style={par(14)} />
        <g fill="#06080b" style={par(24)}>
          {trees.map((t, i) => <use key={i} href="#pine" x={t.x - 20} y={H - t.h} width={t.h * 0.32} height={t.h} />)}
          <rect y={H - 6} width={W + 100} height="6" x="-50" />
        </g>
        {/* вышка-ретранслятор */}
        <g style={par(14)} stroke="#06080b" strokeWidth="3" fill="none">
          <path d="M330 640 L352 430 L374 640 M338 570 H366 M344 500 H360 M335 610 L370 540 M369 610 L334 540" />
          <circle cx="352" cy="426" r="4" fill="#e5202b" stroke="none" className="animate-pulse2" />
        </g>
      </svg>
      {/* дрейфующий туман */}
      <div className="pointer-events-none absolute inset-x-[-20%] bottom-[8%] -z-10 h-64 animate-drift bg-[radial-gradient(ellipse_at_center,rgba(180,195,208,.10),transparent_65%)] blur-2xl" />
      <div className="pointer-events-none absolute inset-x-[-20%] bottom-0 -z-10 h-48 animate-drift-slow bg-[radial-gradient(ellipse_at_center,rgba(180,195,208,.08),transparent_70%)] blur-2xl" />
      {/* снег/пепел */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        {flakes.map((f, i) => (
          <span key={i} className="absolute top-0 animate-fall rounded-full bg-ice-100" style={{ left: `${f.l}%`, width: f.s, height: f.s, opacity: f.o, animationDuration: `${f.d}s`, animationDelay: `${f.delay}s` }} />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night-950 to-transparent" />

      {/* прицел */}
      <div ref={reticle} className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block" aria-hidden>
        <div className="-ml-6 -mt-6 h-12 w-12">
          <svg viewBox="0 0 48 48" className="h-12 w-12 text-flare-500" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="24" cy="24" r="14" strokeOpacity=".6" />
            <path d="M24 2v12M24 34v12M2 24h12M34 24h12" />
            <circle cx="24" cy="24" r="1.5" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* HUD */}
      <div className="container relative flex flex-1 flex-col justify-center pb-10 pt-28">
        <div className="hud mb-8 flex animate-rise flex-wrap items-center gap-x-6 gap-y-2">
          <ServerBadge servers={servers} />
          <span>Чернорусь · PvP</span>
          <span>СНГ</span>
        </div>
        <h1 aria-label="DAYZHAM" className="font-display font-black uppercase leading-[.82] tracking-tight">
          <span aria-hidden className="block text-[19vw] md:text-[clamp(6rem,15vh,10rem)]">
            {"DAYZ".split("").map((c, i) => (
              <span key={i} className="letter bg-gradient-to-b from-ice-50 via-ice-100 to-ice-500 bg-clip-text text-transparent" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>{c}</span>
            ))}
          </span>
          <span aria-hidden className="glow -mt-1 block text-[19vw] text-flare-500 md:text-[clamp(6rem,15vh,10rem)]">
            {"HAM".split("").map((c, i) => (
              <span key={i} className="letter" style={{ animationDelay: `${0.4 + i * 0.07}s` }}>{c}</span>
            ))}
          </span>
        </h1>
        <p className="mt-7 max-w-lg animate-rise text-balance text-xl font-medium text-ice-100 [animation-delay:.2s] md:text-2xl">{site.tagline}</p>
        <p className="mt-3 max-w-lg animate-rise text-ice-500 [animation-delay:.25s]">{site.description}</p>
        <div className="mt-10 flex animate-rise flex-wrap gap-3 [animation-delay:.3s]">
          <LinkButton href="/servers/">Начать выживание <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></LinkButton>
          <LinkButton href={config.discordUrl} external variant="outline"><Icon name="discord" className="h-4 w-4" /> Discord</LinkButton>
        </div>
      </div>

      <div className="container hud relative flex items-end justify-between pb-14">
        <div className="hidden flex-col gap-1 sm:flex">
          <span>Сектор</span>
          <span className="text-ice-100">Чернорусь · 51.2°N 36.8°E</span>
        </div>
        <a href="#about" className="flex flex-col items-center gap-2 hover:text-flare-400">
          <span>Вниз</span>
          <span className="block h-10 w-px bg-gradient-to-b from-flare-500 to-transparent" />
        </a>
        <div className="flex flex-col items-end gap-1">
          <span>МСК</span>
          <Clock />
        </div>
      </div>
    </section>
  );
}
