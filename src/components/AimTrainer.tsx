"use client";
/** Aim-тренажёр: Флик, Трекинг, Реакция. Всё на canvas, рекорды — в localStorage браузера. */
import * as Tabs from "@radix-ui/react-tabs";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "./ui/Button";

type Mode = "flick" | "track" | "react";
type Phase = "idle" | "countdown" | "play" | "done";
type Size = "s" | "m" | "l";
type Cross = "cross" | "dot" | "circle";
type Settings = { size: Size; duration: 30 | 60; sound: boolean; cross: Cross; color: string };
type Result = { score: number; lines: [string, string][] };

const MODES: { id: Mode; title: string; text: string }[] = [
  { id: "flick", title: "Флик", text: "Три мишени на экране. Попадай как можно быстрее — каждая сбитая появляется в новом месте." },
  { id: "track", title: "Трекинг", text: "Мишень двигается непредсказуемо. Держи прицел на ней как можно дольше." },
  { id: "react", title: "Реакция", text: "5 раундов. Жди зелёный экран и кликай. Клик раньше времени — фальстарт." },
];
const RADIUS: Record<Size, number> = { s: 16, m: 24, l: 34 };
const COLORS = ["#5ff0b0", "#e5202b", "#e6edf3", "#ffd84a"];
const DEFAULTS: Settings = { size: "m", duration: 30, sound: true, cross: "cross", color: COLORS[0] };
const KEY = "dayzham-aim";

function readStore(): { settings: Settings; best: Partial<Record<Mode, number>> } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { settings: { ...DEFAULTS, ...v.settings }, best: v.best || {} };
  } catch {
    return { settings: DEFAULTS, best: {} };
  }
}
function writeStore(settings: Settings, best: Partial<Record<Mode, number>>) {
  try { localStorage.setItem(KEY, JSON.stringify({ settings, best })); } catch {}
}

/* короткий синтезированный звук попадания */
let audio: AudioContext | null = null;
function beep(freq = 880, len = 0.06, vol = 0.08) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + len);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + len);
  } catch {}
}

export function AimTrainer() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("flick");
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [best, setBest] = useState<Partial<Record<Mode, number>>>({});
  const [hud, setHud] = useState({ time: 0, a: "", b: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [newBest, setNewBest] = useState(false);

  // изменяемое состояние игры — в ref, чтобы не перерисовывать React каждый кадр
  const g = useRef({
    w: 800, h: 450, mx: -100, my: -100, start: 0, last: 0, ended: false,
    targets: [] as { x: number; y: number; born: number }[],
    fx: [] as { x: number; y: number; t: number; c: string }[],
    hits: 0, shots: 0, ttk: [] as number[],
    tr: { x: 400, y: 225, vx: 200, vy: 120 }, on: 0, total: 0,
    rx: { round: 0, state: "wait" as "wait" | "go" | "early", goAt: 0, times: [] as number[], early: 0, timer: 0 as unknown as ReturnType<typeof setTimeout> },
  });

  useEffect(() => {
    const s = readStore();
    setSettings(s.settings); setBest(s.best);
  }, []);
  const updateSettings = (p: Partial<Settings>) => {
    const next = { ...settings, ...p };
    setSettings(next); writeStore(next, best);
  };

  // размер canvas под контейнер и DPR
  useEffect(() => {
    const el = wrap.current, c = canvas.current;
    if (!el || !c) return;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.current.w = el.clientWidth; g.current.h = el.clientHeight;
      c.width = el.clientWidth * dpr; c.height = el.clientHeight * dpr;
      c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const spawn = useCallback((now: number) => {
    const s = g.current, r = RADIUS[settings.size], m = r + 20;
    for (let tries = 0; tries < 30; tries++) {
      const x = m + Math.random() * (s.w - m * 2), y = m + Math.random() * (s.h - m * 2);
      if (s.targets.every((t) => Math.hypot(t.x - x, t.y - y) > r * 3)) return { x, y, born: now };
    }
    return { x: s.w / 2, y: s.h / 2, born: now };
  }, [settings.size]);

  const finish = useCallback((res: Result) => {
    if (g.current.ended) return;
    g.current.ended = true;
    const prev = best[mode];
    // для реакции лучший — меньший, для остальных — больший
    const better = prev == null || (mode === "react" ? res.score < prev : res.score > prev);
    const nb = better ? { ...best, [mode]: res.score } : best;
    if (better) { setBest(nb); writeStore(settings, nb); }
    setNewBest(better && res.score > 0);
    setResult(res);
    setPhase("done");
    if (settings.sound) beep(better ? 1320 : 520, 0.18, 0.06);
  }, [best, mode, settings]);

  /* ---------- реакция: раунды ---------- */
  const nextRound = useCallback(() => {
    const s = g.current.rx;
    s.state = "wait";
    clearTimeout(s.timer);
    s.timer = setTimeout(() => { s.state = "go"; s.goAt = performance.now(); }, 1200 + Math.random() * 2800);
  }, []);

  const start = () => {
    const s = g.current;
    s.ended = false; s.hits = 0; s.shots = 0; s.ttk = []; s.fx = []; s.on = 0; s.total = 0; s.targets = [];
    s.tr = { x: s.w / 2, y: s.h / 2, vx: 220, vy: 140 };
    s.rx = { round: 0, state: "wait", goAt: 0, times: [], early: 0, timer: s.rx.timer };
    setResult(null);
    if (settings.sound) beep(660, 0.04, 0.03);
    if (mode === "react") { setPhase("play"); nextRound(); return; }
    setCount(3); setPhase("countdown");
  };

  // обратный отсчёт
  useEffect(() => {
    if (phase !== "countdown") return;
    if (count === 0) {
      const now = performance.now(), s = g.current;
      s.start = now; s.last = now;
      if (mode === "flick") s.targets = [];
      if (mode === "flick") for (let i = 0; i < 3; i++) s.targets.push(spawn(now));
      setPhase("play");
      return;
    }
    if (settings.sound) beep(440, 0.05, 0.04);
    const t = setTimeout(() => setCount((c) => c - 1), 650);
    return () => clearTimeout(t);
  }, [phase, count, mode, spawn, settings.sound]);

  useEffect(() => () => clearTimeout(g.current.rx.timer), []);

  /* ---------- игровой цикл и отрисовка ---------- */
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0, hudAt = 0;
    const r = RADIUS[settings.size];

    const drawCross = (x: number, y: number) => {
      ctx.strokeStyle = settings.color; ctx.fillStyle = settings.color; ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 3;
      if (settings.cross === "cross") {
        ctx.beginPath();
        ctx.moveTo(x - 12, y); ctx.lineTo(x - 4, y); ctx.moveTo(x + 4, y); ctx.lineTo(x + 12, y);
        ctx.moveTo(x, y - 12); ctx.lineTo(x, y - 4); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 12);
        ctx.stroke();
      } else if (settings.cross === "circle") {
        ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    };
    const drawTarget = (x: number, y: number, rad: number, hot = false) => {
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fillStyle = hot ? "rgba(95,240,176,.18)" : "rgba(229,32,43,.14)"; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = hot ? "#5ff0b0" : "#e5202b"; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, rad * 0.58, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(230,237,243,.7)"; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, Math.max(3, rad * 0.16), 0, Math.PI * 2); ctx.fillStyle = hot ? "#5ff0b0" : "#e5202b"; ctx.fill();
    };
    const drawGrid = (w: number, h: number) => {
      ctx.fillStyle = "#0b1016"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(180,195,208,.05)"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += 48) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
      for (let y = 0; y < h; y += 48) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
      ctx.stroke();
    };

    const frame = (now: number) => {
      const s = g.current, { w, h } = s;
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      const playing = phase === "play";
      const elapsed = (now - s.start) / 1000;
      const left = Math.max(0, settings.duration - elapsed);

      if (mode === "react") {
        const st = s.rx.state;
        ctx.fillStyle = !playing ? "#0b1016" : st === "go" ? "#16a36b" : st === "early" ? "#7a1f0a" : "#2a1410";
        ctx.fillRect(0, 0, w, h);
        if (playing) {
          ctx.fillStyle = "#f4f8fb"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = `800 ${Math.min(64, w / 9)}px Unbounded, sans-serif`;
          ctx.fillText(st === "go" ? "ЖМИ!" : st === "early" ? "ФАЛЬСТАРТ" : "ЖДИ…", w / 2, h / 2 - 10);
          ctx.font = "500 14px 'JetBrains Mono', monospace"; ctx.fillStyle = "rgba(244,248,251,.7)";
          ctx.fillText(st === "early" ? "Кликни, чтобы повторить раунд" : `Раунд ${s.rx.round + 1} из 5`, w / 2, h / 2 + 44);
        }
      } else {
        drawGrid(w, h);
        if (playing && mode === "flick") {
          for (const t of s.targets) drawTarget(t.x, t.y, r * Math.min(1, (now - t.born) / 120));
        }
        if ((playing || phase === "countdown") && mode === "track") {
          const t = s.tr;
          if (playing) {
            // плавное случайное ускорение + отскок от краёв
            t.vx += (Math.random() - 0.5) * 1800 * dt; t.vy += (Math.random() - 0.5) * 1800 * dt;
            const sp = Math.hypot(t.vx, t.vy), max = 340, min = 140;
            if (sp > max) { t.vx *= max / sp; t.vy *= max / sp; }
            if (sp < min) { t.vx *= min / (sp || 1); t.vy *= min / (sp || 1); }
            t.x += t.vx * dt; t.y += t.vy * dt;
            if (t.x < r || t.x > w - r) { t.vx *= -1; t.x = Math.max(r, Math.min(w - r, t.x)); }
            if (t.y < r || t.y > h - r) { t.vy *= -1; t.y = Math.max(r, Math.min(h - r, t.y)); }
            const hot = Math.hypot(s.mx - t.x, s.my - t.y) < r;
            s.total += dt; if (hot) s.on += dt;
            drawTarget(t.x, t.y, r, hot);
          } else drawTarget(t.x, t.y, r);
        }
        // эффекты попаданий
        s.fx = s.fx.filter((f) => now - f.t < 380);
        for (const f of s.fx) {
          const k = (now - f.t) / 380;
          ctx.beginPath(); ctx.arc(f.x, f.y, r * (1 + k * 1.4), 0, Math.PI * 2);
          ctx.strokeStyle = f.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
        }
        if (phase === "countdown") {
          ctx.fillStyle = "#e5202b"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = `900 ${Math.min(140, w / 5)}px Unbounded, sans-serif`;
          ctx.fillText(String(count || ""), w / 2, h / 2);
        }
        if (playing && left <= 0) {
          if (mode === "flick") {
            const acc = s.shots ? s.hits / s.shots : 0;
            const avg = s.ttk.length ? s.ttk.reduce((a, b) => a + b, 0) / s.ttk.length : 0;
            finish({
              score: Math.round(s.hits * 100 * acc * acc * (30 / settings.duration)),
              lines: [["Попадания", String(s.hits)], ["Точность", `${Math.round(acc * 100)}%`], ["Среднее время", avg ? `${Math.round(avg)} мс` : "—"], ["Попаданий/мин", String(Math.round(s.hits / (settings.duration / 60)))]],
            });
          } else {
            const pct = s.total ? (s.on / s.total) * 100 : 0;
            finish({ score: Math.round(pct * 10), lines: [["На цели", `${pct.toFixed(1)}%`], ["Время на цели", `${s.on.toFixed(1)} с`], ["Длительность", `${settings.duration} с`]] });
          }
        }
      }
      if (s.mx >= 0 && (playing || phase === "countdown" || phase === "idle")) drawCross(s.mx, s.my);

      if (playing && now - hudAt > 100) {
        hudAt = now;
        if (mode === "flick") setHud({ time: left, a: `${s.hits} попаданий`, b: `${s.shots ? Math.round((s.hits / s.shots) * 100) : 100}% точность` });
        else if (mode === "track") setHud({ time: left, a: `${s.total ? ((s.on / s.total) * 100).toFixed(1) : "0.0"}% на цели`, b: "" });
        else setHud({ time: -1, a: `Раунд ${s.rx.round + 1}/5`, b: s.rx.times.length ? `последний ${Math.round(s.rx.times[s.rx.times.length - 1])} мс` : "" });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, mode, settings, count, finish]);

  const pos = (e: React.PointerEvent) => {
    const b = canvas.current!.getBoundingClientRect();
    g.current.mx = e.clientX - b.left; g.current.my = e.clientY - b.top;
  };
  const onDown = (e: React.PointerEvent) => {
    pos(e);
    if (phase !== "play") return;
    const s = g.current, now = performance.now();
    if (mode === "flick") {
      s.shots++;
      const r = RADIUS[settings.size];
      const i = s.targets.findIndex((t) => Math.hypot(t.x - s.mx, t.y - s.my) <= r);
      if (i >= 0) {
        const t = s.targets[i];
        s.hits++; s.ttk.push(now - t.born);
        s.fx.push({ x: t.x, y: t.y, t: now, c: "#5ff0b0" });
        s.targets[i] = spawn(now);
        if (settings.sound) beep(1100 + Math.random() * 200);
      } else {
        s.fx.push({ x: s.mx, y: s.my, t: now, c: "#e5202b" });
        if (settings.sound) beep(180, 0.05, 0.04);
      }
    } else if (mode === "react") {
      const rx = s.rx;
      if (rx.state === "wait") { clearTimeout(rx.timer); rx.state = "early"; rx.early++; if (settings.sound) beep(160, 0.15, 0.05); return; }
      if (rx.state === "early") { nextRound(); return; }
      rx.times.push(now - rx.goAt);
      if (settings.sound) beep(1200);
      rx.round++;
      if (rx.round >= 5) {
        const avg = rx.times.reduce((a, b) => a + b, 0) / rx.times.length;
        finish({ score: Math.round(avg), lines: [["Среднее", `${Math.round(avg)} мс`], ["Лучшее", `${Math.round(Math.min(...rx.times))} мс`], ["Фальстарты", String(rx.early)]] });
      } else nextRound();
    }
  };

  const changeMode = (m: string) => {
    clearTimeout(g.current.rx.timer);
    setMode(m as Mode); setPhase("idle"); setResult(null);
  };
  const fmtBest = (m: Mode) => {
    const v = best[m];
    if (v == null) return "—";
    return m === "react" ? `${v} мс` : String(v);
  };
  const scoreLabel = mode === "react" ? `${result?.score} мс` : String(result?.score ?? 0);

  return (
    <Tabs.Root value={mode} onValueChange={changeMode} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Tabs.List className="flex gap-1 border-b border-night-700" aria-label="Режим тренировки">
          {MODES.map((m) => (
            <Tabs.Trigger key={m.id} value={m.id} disabled={phase === "play" || phase === "countdown"}
              className="-mb-px border-b-2 border-transparent px-4 py-3.5 font-display text-xs font-semibold uppercase tracking-wider text-ice-500 transition-colors hover:text-ice-100 disabled:opacity-40 data-[state=active]:border-flare-500 data-[state=active]:text-ice-50 sm:px-6">
              {m.title}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <div ref={wrap} className="panel relative aspect-[4/3] w-full overflow-hidden sm:aspect-video">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-none touch-none"
            onPointerDown={onDown} onPointerMove={pos} onPointerLeave={() => { g.current.mx = -100; }} aria-label="Поле тренировки" />

          {/* HUD */}
          {phase === "play" && (
            <div className="hud pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-ice-100">{hud.a}</span>
              {hud.time >= 0 && <span className={clsx("font-display text-2xl font-black tabular-nums", hud.time < 5 ? "text-flare-500" : "text-ice-50")}>{hud.time.toFixed(1)}</span>}
              <span className="text-ice-100">{hud.b}</span>
            </div>
          )}

          {/* старт */}
          {phase === "idle" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-night-950/70 p-6 text-center backdrop-blur-[2px]">
              <p className="hud text-flare-400">Режим</p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase text-ice-50 md:text-5xl">{MODES.find((m) => m.id === mode)!.title}</h2>
              <p className="mt-3 max-w-md text-ice-300">{MODES.find((m) => m.id === mode)!.text}</p>
              <Button onClick={start} className="mt-8">Начать</Button>
            </div>
          )}

          {/* результат */}
          {phase === "done" && result && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-night-950/85 p-6 text-center backdrop-blur-sm">
              <p className={clsx("hud", newBest ? "text-signal-400" : "text-flare-400")}>{newBest ? "Новый рекорд" : "Результат"}</p>
              <p className="mt-2 font-display text-6xl font-black text-ice-50 md:text-7xl">{scoreLabel}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-10 gap-y-3 text-left sm:grid-cols-4">
                {result.lines.map(([k, v]) => (
                  <div key={k}><dt className="hud">{k}</dt><dd className="mt-1 font-display text-lg font-bold text-ice-100">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-8 flex gap-3">
                <Button onClick={start}>Ещё раз</Button>
                <Button variant="outline" onClick={() => setPhase("idle")}>Меню</Button>
              </div>
            </div>
          )}
        </div>
        {MODES.map((m) => <Tabs.Content key={m.id} value={m.id} className="hidden" />)}
      </div>

      {/* настройки */}
      <aside className="flex flex-col gap-4 lg:pt-[52px]">
        <div className="panel p-5">
          <p className="hud mb-4">Рекорды</p>
          <dl className="grid gap-3">
            {MODES.map((m) => (
              <div key={m.id} className="flex items-baseline justify-between">
                <dt className={clsx("text-sm", m.id === mode ? "text-ice-50" : "text-ice-500")}>{m.title}</dt>
                <dd className="font-display text-lg font-bold tabular-nums text-ice-100">{fmtBest(m.id)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <fieldset className="panel p-5" disabled={phase === "play" || phase === "countdown"}>
          <legend className="sr-only">Настройки</legend>
          <p className="hud mb-3">Размер мишени</p>
          <div className="grid grid-cols-3 gap-1">
            {(["s", "m", "l"] as Size[]).map((s) => (
              <button key={s} onClick={() => updateSettings({ size: s })} aria-pressed={settings.size === s}
                className={clsx("h-10 rounded-lg font-display text-xs font-semibold uppercase", settings.size === s ? "bg-flare-500 text-white" : "bg-night-950 text-ice-300 ring-1 ring-inset ring-night-600 hover:text-ice-50")}>
                {{ s: "Малая", m: "Средняя", l: "Большая" }[s]}
              </button>
            ))}
          </div>
          <p className="hud mb-3 mt-5">Длительность</p>
          <div className="grid grid-cols-2 gap-1">
            {([30, 60] as const).map((d) => (
              <button key={d} onClick={() => updateSettings({ duration: d })} aria-pressed={settings.duration === d}
                className={clsx("h-10 rounded-lg font-display text-xs font-semibold", settings.duration === d ? "bg-flare-500 text-white" : "bg-night-950 text-ice-300 ring-1 ring-inset ring-night-600 hover:text-ice-50")}>
                {d} сек
              </button>
            ))}
          </div>
          <p className="hud mb-3 mt-5">Прицел</p>
          <div className="flex gap-1">
            {(["cross", "dot", "circle"] as Cross[]).map((c) => (
              <button key={c} onClick={() => updateSettings({ cross: c })} aria-pressed={settings.cross === c} aria-label={{ cross: "Крест", dot: "Точка", circle: "Круг" }[c]}
                className={clsx("flex h-10 flex-1 items-center justify-center rounded-lg", settings.cross === c ? "bg-night-700 ring-1 ring-inset ring-flare-500" : "bg-night-950 ring-1 ring-inset ring-night-600")}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke={settings.color} strokeWidth="2">
                  {c === "cross" && <path d="M2 12h6M16 12h6M12 2v6M12 16v6" />}
                  {c === "circle" && <circle cx="12" cy="12" r="8" />}
                  <circle cx="12" cy="12" r="1.5" fill={settings.color} />
                </svg>
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-1">
            {COLORS.map((c) => (
              <button key={c} onClick={() => updateSettings({ color: c })} aria-label={`Цвет прицела ${c}`} aria-pressed={settings.color === c}
                className={clsx("h-10 flex-1 rounded-lg ring-inset", settings.color === c ? "ring-2 ring-ice-50" : "ring-1 ring-night-600")} style={{ background: c }} />
            ))}
          </div>
          <label className="mt-5 flex cursor-pointer items-center justify-between">
            <span className="hud">Звук</span>
            <input type="checkbox" checked={settings.sound} onChange={(e) => updateSettings({ sound: e.target.checked })} className="h-5 w-5 accent-flare-500" />
          </label>
        </fieldset>
        <p className="text-xs leading-relaxed text-ice-700">Рекорды хранятся в этом браузере. Таблица лидеров появится после подключения авторизации.</p>
      </aside>
    </Tabs.Root>
  );
}
