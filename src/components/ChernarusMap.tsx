"use client";
/**
 * Интерактивная схема Черноруси (своя векторная отрисовка, без чужих тайлов).
 * Координаты в километрах: x — на восток, y — с севера на юг, карта S × S км.
 */
import clsx from "clsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { rng } from "@/lib/scene";
import { Icon } from "./Icon";
import type { MapLocation, MapLocationType } from "@/lib/types";

const S = 15.36;
const MIN = 1, MAX = 14;

const TYPES: Record<MapLocationType, { label: string; one: string; color: string }> = {
  city: { label: "Города", one: "Город", color: "#e6edf3" },
  town: { label: "Посёлки", one: "Посёлок", color: "#b4c3d0" },
  village: { label: "Деревни", one: "Деревня", color: "#7a8a99" },
  airfield: { label: "Аэродромы", one: "Аэродром", color: "#ffa47a" },
  military: { label: "Военные базы", one: "Военная база", color: "#ff5a1f" },
  trader: { label: "Трейдеры", one: "Трейдер", color: "#5ff0b0" },
  safezone: { label: "Сейф-зоны", one: "Сейф-зона", color: "#22d68f" },
};

/* ---------- статичная география (считается один раз) ---------- */
const COAST: [number, number][] = [
  [15.36, 0.3], [14.6, 1.0], [14.3, 2.3], [13.6, 3.5], [13.0, 4.5], [12.6, 5.7], [13.0, 6.8], [13.3, 7.6], [14.0, 9.2],
  [13.6, 10.3], [13.0, 11.4], [12.3, 12.1], [11.5, 12.8], [10.4, 13.5], [9.2, 13.3], [8.0, 13.0], [6.6, 13.3], [4.5, 13.6], [2.0, 13.7], [0, 13.9],
];
function jagged(pts: [number, number][], seed: number, amp = 0.09) {
  const r = rng(seed);
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const nx = -(y2 - y1), ny = x2 - x1, len = Math.hypot(nx, ny) || 1;
    for (let k = 0; k < 6; k++) {
      const t = k / 6, j = k === 0 ? 0 : (r() - 0.5) * 2 * amp;
      out.push([x1 + (x2 - x1) * t + (nx / len) * j, y1 + (y2 - y1) * t + (ny / len) * j]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const coast = jagged(COAST, 11);
const LAND = "M0 0 L" + coast.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join(" L") + " Z";
function blob(cx: number, cy: number, rad: number, seed: number) {
  const r = rng(seed), ph = r() * 6, pts: string[] = [];
  for (let k = 0; k < 18; k++) {
    const t = (k / 18) * Math.PI * 2;
    const w = rad * (0.75 + 0.25 * Math.sin(3 * t + ph) + r() * 0.15);
    pts.push(`${(cx + Math.cos(t) * w * 1.3).toFixed(3)} ${(cy + Math.sin(t) * w).toFixed(3)}`);
  }
  return "M" + pts.join(" L") + " Z";
}
const ISLAND = blob(13.6, 12.6, 0.28, 5);
const LAKES = [blob(11.3, 10.4, 0.25, 8), blob(6.4, 11.8, 0.12, 9), blob(9.0, 4.6, 0.18, 10)];
function hills(cx: number, cy: number, n: number, step: number, seed: number) {
  return Array.from({ length: n }, (_, i) => blob(cx, cy, step * (i + 1), seed + i * 0.01));
}
const HILLS = [...hills(4.2, 8.6, 6, 0.22, 21), ...hills(9.0, 10.2, 5, 0.2, 33), ...hills(10.0, 4.0, 6, 0.24, 47), ...hills(2.4, 3.5, 5, 0.25, 59), ...hills(7.2, 5.6, 4, 0.2, 71)];

const ROADS_MAIN = [
  ["kamenka", "komarovo", "balota", "chernogorsk", "prigorodki", "elektro", "kamyshovo", "tulga", "solnichniy", "nizhnoye", "berezino", "svetlojarsk", "novodmitrovsk"],
  ["chernogorsk", "nadezhdino", "vyshnoye", "stary", "kabanino", "vybor", "nwaf"],
  ["vybor", "nwaf", "grishino", "gvozdno", "severograd", "krasnostav", "krasnostav-af", "svetlojarsk"],
];
const ROADS_MINOR = [
  ["kamenka", "pavlovo", "zelenogorsk", "pustoshka", "vybor"],
  ["zelenogorsk", "kozlovka", "nadezhdino"],
  ["elektro", "staroye", "shakhovka", "gorka", "polana", "orlovets", "nizhnoye"],
  ["stary", "novy", "guglovo", "gorka", "dubrovka", "krasnostav"],
  ["mogilevka", "guglovo"], ["chernogorsk", "mogilevka", "staroye", "msta", "kamyshovo"],
  ["polana", "dolina", "berezino"], ["pustoshka", "myshkino", "tisy"], ["novy", "grishino"], ["severograd", "pobeda", "novodmitrovsk"],
];

/* ---------- утилиты ---------- */
const grid = (v: number) => String(Math.max(0, Math.round(v * 10))).padStart(3, "0");
const fmtDist = (km: number) => (km < 1 ? `${Math.round(km * 1000)} м` : `${km.toFixed(2)} км`);
type UserMark = { id: string; name: string; x: number; y: number };
type Tool = "pan" | "ruler" | "mark";
const STORE = "dayzham-map-marks";
const load = (): UserMark[] => {
  try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch { return []; }
};
const save = (m: UserMark[]) => {
  try { localStorage.setItem(STORE, JSON.stringify(m)); } catch {}
};

export function ChernarusMap({ locations }: { locations: MapLocation[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(800); // размер карты на экране, px
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const [layers, setLayers] = useState<Record<MapLocationType, boolean>>(
    () => Object.fromEntries(Object.keys(TYPES).map((t) => [t, true])) as Record<MapLocationType, boolean>,
  );
  const [selected, setSelected] = useState<MapLocation | null>(null);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [tool, setTool] = useState<Tool>("pan");
  const [ruler, setRuler] = useState<[number, number][]>([]);
  const [marks, setMarks] = useState<UserMark[]>([]);
  const [query, setQuery] = useState("");
  const drag = useRef<{ id: number; sx: number; sy: number; p: [number, number]; v: typeof view; moved: boolean } | null>(null);
  const pointers = useRef(new Map<number, [number, number]>());
  const pinch = useRef<{ d: number; v: typeof view; mid: [number, number] } | null>(null);

  const byId = useMemo(() => Object.fromEntries(locations.map((l) => [l.id, l])), [locations]);
  const roadPath = useCallback(
    (ids: string[]) => {
      const pts = ids.map((i) => byId[i]).filter(Boolean);
      return pts.length > 1 ? "M" + pts.map((p) => `${p.x} ${p.y}`).join(" L") : "";
    },
    [byId],
  );
  const forests = useMemo(() => {
    const r = rng(2026), out: string[] = [];
    for (let i = 0; out.length < 70 && i < 600; i++) {
      const x = 0.4 + r() * 13, y = 0.4 + r() * 12.4;
      if (locations.some((l) => (l.type === "city" || l.type === "town") && Math.hypot(l.x - x, l.y - y) < 0.7)) continue;
      out.push(blob(x, y, 0.2 + r() * 0.45, i + 3));
    }
    return out;
  }, [locations]);

  useEffect(() => setMarks(load()), []);
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPx(Math.min(el.clientWidth, el.clientHeight) || 800));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** экран → координаты svg (до зума) */
  const toSvg = useCallback((cx: number, cy: number): [number, number] => {
    const el = svgRef.current!;
    const pt = el.createSVGPoint();
    pt.x = cx; pt.y = cy;
    const p = pt.matrixTransform(el.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }, []);
  const toWorld = useCallback((cx: number, cy: number, v = view): [number, number] => {
    const [x, y] = toSvg(cx, cy);
    return [(x - v.x) / v.k, (y - v.y) / v.k];
  }, [toSvg, view]);

  const clampView = (v: typeof view) => {
    const k = Math.min(MAX, Math.max(MIN, v.k));
    const pad = S * 0.35;
    return { k, x: Math.min(pad, Math.max(S - S * k - pad, v.x)), y: Math.min(pad, Math.max(S - S * k - pad, v.y)) };
  };
  const zoomAt = useCallback((p: [number, number], f: number, base = view) => {
    const k = Math.min(MAX, Math.max(MIN, base.k * f));
    const r = k / base.k;
    setView(clampView({ k, x: p[0] - (p[0] - base.x) * r, y: p[1] - (p[1] - base.y) * r }));
  }, [view]);
  const zoomCenter = (f: number) => zoomAt([S / 2, S / 2], f);
  const flyTo = (l: MapLocation, k = 4) => {
    setSelected(l);
    setView(clampView({ k, x: S / 2 - l.x * k, y: S / 2 - l.y * k }));
  };

  // колесо: нужен non-passive слушатель, чтобы не скроллить страницу
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(toSvg(e.clientX, e.clientY), Math.exp(-e.deltaY * 0.0018));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, toSvg]);

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), v: view, mid: toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) };
      drag.current = null;
      return;
    }
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, p: toSvg(e.clientX, e.clientY), v: view, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const w = toWorld(e.clientX, e.clientY);
    setHover(w[0] >= 0 && w[0] <= S && w[1] >= 0 && w[1] <= S ? w : null);
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomAt(pinch.current.mid, d / pinch.current.d, pinch.current.v);
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true;
    if (!d.moved) return;
    const p = toSvg(e.clientX, e.clientY);
    setView(clampView({ ...d.v, x: d.v.x + p[0] - d.p[0], y: d.v.y + p[1] - d.p[1] }));
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved || d.id !== e.pointerId) return;
    const [x, y] = toWorld(e.clientX, e.clientY);
    if (x < 0 || y < 0 || x > S || y > S) return;
    if (tool === "ruler") setRuler((r) => (r.length >= 2 ? [[x, y]] : [...r, [x, y]]));
    else if (tool === "mark") {
      const next = [...marks, { id: String(Date.now()), name: `Метка ${marks.length + 1}`, x, y }];
      setMarks(next); save(next);
    } else setSelected(null);
  };

  const removeMark = (id: string) => {
    const next = marks.filter((m) => m.id !== id);
    setMarks(next); save(next);
  };

  const u = S / px / view.k; // 1 экранный пиксель в км
  const visible = locations.filter((l) => layers[l.type]);
  // на маленьком экране показываем меньше подписей, остальные — при приближении
  const dense = px < 640;
  const mk = u * (dense ? 0.68 : 1); // масштаб маркеров
  const LABEL_K: Record<MapLocationType, number> = dense
    ? { city: 1, military: 1.8, airfield: 1.8, trader: 1.8, safezone: 1.8, town: 2.4, village: 3.6 }
    : { city: 1, military: 1, airfield: 1, trader: 1, safezone: 1, town: 1.6, village: 3 };
  const showLabel = (t: MapLocationType) => view.k >= LABEL_K[t];
  const found = query.trim()
    ? locations.filter((l) => l.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
    : [];
  const dist = ruler.length === 2 ? Math.hypot(ruler[0][0] - ruler[1][0], ruler[0][1] - ruler[1][1]) : 0;

  const tools: { id: Tool; label: string; icon: string }[] = [
    { id: "pan", label: "Обзор", icon: "crosshair" },
    { id: "ruler", label: "Линейка", icon: "arrow" },
    { id: "mark", label: "Метка", icon: "pin" },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* КАРТА */}
      <div className="panel brackets relative overflow-hidden bg-[#0a1a26]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${S} ${S}`}
          className={clsx("block aspect-square max-h-[82vh] w-full touch-none select-none", tool === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair")}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => setHover(null)}
          role="application"
          aria-label="Интерактивная карта Черноруси"
        >
          <defs>
            <clipPath id="land"><path d={LAND} /></clipPath>
            <pattern id="waves" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
              <path d="M0 .25 Q.125 .2 .25 .25 T.5 .25" fill="none" stroke="#1d3a4f" strokeWidth=".012" />
            </pattern>
          </defs>
          <rect x={-S} y={-S} width={S * 3} height={S * 3} fill="#0a1a26" />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <rect width={S} height={S} fill="url(#waves)" />
            <path d={LAND} fill="#141c24" stroke="#3a4a5b" strokeWidth={u * 1.5} />
            <path d={ISLAND} fill="#141c24" stroke="#3a4a5b" strokeWidth={u * 1.5} />
            <g clipPath="url(#land)">
              {forests.map((d, i) => <path key={i} d={d} fill="#152620" opacity=".9" />)}
              {HILLS.map((d, i) => <path key={i} d={d} fill="none" stroke="#b4c3d0" strokeOpacity=".07" strokeWidth={u} />)}
              {LAKES.map((d, i) => <path key={i} d={d} fill="#0f2738" stroke="#1d3a4f" strokeWidth={u} />)}
              {ROADS_MINOR.map((r, i) => <path key={i} d={roadPath(r)} fill="none" stroke="#4c5a68" strokeWidth={u * 1.2} strokeDasharray={`${u * 4} ${u * 3}`} />)}
              {ROADS_MAIN.map((r, i) => <path key={i} d={roadPath(r)} fill="none" stroke="#7a8a99" strokeWidth={u * 2.2} strokeLinejoin="round" />)}
            </g>
            {/* сетка 1 км */}
            <g stroke="#b4c3d0" strokeOpacity=".06" strokeWidth={u}>
              {Array.from({ length: 16 }, (_, i) => (
                <g key={i}><line x1={i} y1={0} x2={i} y2={S} /><line x1={0} y1={i} x2={S} y2={i} /></g>
              ))}
            </g>
            <g fill="#7a8a99" fontFamily="JetBrains Mono, monospace" fontSize={u * 10}>
              {Array.from({ length: 15 }, (_, i) => (
                <g key={i}>
                  <text x={i + 0.5} y={u * 14} textAnchor="middle">{String(i).padStart(2, "0")}</text>
                  <text x={u * 6} y={i + 0.5 + u * 3}>{String(i).padStart(2, "0")}</text>
                </g>
              ))}
            </g>

            {/* линейка */}
            {ruler.length > 0 && (
              <g>
                {ruler.length === 2 && (
                  <>
                    <line x1={ruler[0][0]} y1={ruler[0][1]} x2={ruler[1][0]} y2={ruler[1][1]} stroke="#ff5a1f" strokeWidth={u * 2} strokeDasharray={`${u * 6} ${u * 4}`} />
                    <g transform={`translate(${(ruler[0][0] + ruler[1][0]) / 2} ${(ruler[0][1] + ruler[1][1]) / 2}) scale(${u})`}>
                      <rect x={-38} y={-24} width={76} height={20} fill="#ff5a1f" />
                      <text y={-10} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#06080b">{fmtDist(dist)}</text>
                    </g>
                  </>
                )}
                {ruler.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={u * 5} fill="#06080b" stroke="#ff5a1f" strokeWidth={u * 2} />)}
              </g>
            )}

            {/* локации */}
            {visible.map((l) => {
              const c = TYPES[l.type].color, sel = selected?.id === l.id;
              return (
                <g key={l.id} transform={`translate(${l.x} ${l.y}) scale(${mk})`} className="cursor-pointer"
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => { e.stopPropagation(); if (tool === "pan") setSelected(l); }}>
                  <circle r="14" fill="transparent" />
                  {sel && <circle r="16" fill="none" stroke="#ff5a1f" strokeWidth="2" className="animate-pulse2" />}
                  {l.type === "city" && <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" fill={c} stroke="#06080b" strokeWidth="2" />}
                  {l.type === "town" && <circle r="5" fill={c} stroke="#06080b" strokeWidth="2" />}
                  {l.type === "village" && <circle r="3.5" fill={c} stroke="#06080b" strokeWidth="1.5" />}
                  {l.type === "military" && <path d="M0 -9 L8 6 H-8 Z" fill={c} stroke="#06080b" strokeWidth="2" />}
                  {l.type === "airfield" && <path d="M0 -9 L2 -3 L9 1 V3 L2 1 L1.5 6 L4 8 V9 L0 8 L-4 9 V8 L-1.5 6 L-2 1 L-9 3 V1 L-2 -3 Z" fill={c} stroke="#06080b" strokeWidth="1" />}
                  {l.type === "trader" && <><rect x="-7" y="-7" width="14" height="14" fill={c} stroke="#06080b" strokeWidth="2" /><path d="M-3 -2 H3 M-3 2 H3 M0 -5 V5" stroke="#06080b" strokeWidth="1.6" /></>}
                  {l.type === "safezone" && <><circle r="22" fill={c} fillOpacity=".08" stroke={c} strokeWidth="1.5" strokeDasharray="4 3" /><circle r="4" fill={c} /></>}
                  {showLabel(l.type) && (
                    <text y={l.type === "safezone" ? -30 : l.type === "airfield" || l.type === "trader" ? 24 : -13} textAnchor="middle"
                      fontFamily={l.type === "city" ? "Unbounded, sans-serif" : "Manrope, sans-serif"}
                      fontSize={l.type === "city" ? 12 : l.type === "village" ? 10 : 11} fontWeight={l.type === "city" ? 800 : 600}
                      fill={sel ? "#ff7440" : c} stroke="#06080b" strokeWidth="3.5" paintOrder="stroke"
                      style={{ textTransform: l.type === "city" ? "uppercase" : "none" }}>
                      {l.name}
                    </text>
                  )}
                </g>
              );
            })}

            {/* пользовательские метки */}
            {marks.map((m) => (
              <g key={m.id} transform={`translate(${m.x} ${m.y}) scale(${mk})`}>
                <path d="M0 0 C-2 -6 -9 -9 -9 -16 A9 9 0 1 1 9 -16 C9 -9 2 -6 0 0 Z" fill="#ff5a1f" stroke="#06080b" strokeWidth="1.5" />
                <circle cy="-16" r="3.2" fill="#06080b" />
                <text y="14" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Manrope, sans-serif" fill="#ffa47a" stroke="#06080b" strokeWidth="3" paintOrder="stroke">{m.name}</text>
              </g>
            ))}
          </g>
        </svg>

        {/* HUD поверх карты */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3">
          <div className="pointer-events-auto flex gap-1 bg-night-950/85 p-1 backdrop-blur" role="toolbar" aria-label="Инструменты">
            {tools.map((t) => (
              <button key={t.id} onClick={() => { setTool(t.id); if (t.id !== "ruler") setRuler([]); }} aria-pressed={tool === t.id}
                className={clsx("flex h-10 items-center gap-2 px-3 font-display text-[10px] font-semibold uppercase tracking-wider transition-colors", tool === t.id ? "bg-flare-500 text-night-950" : "text-ice-300 hover:text-ice-50")}>
                <Icon name={t.icon} className="h-4 w-4" /><span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

        </div>
        <div className="absolute bottom-3 right-3 flex flex-col gap-1 bg-night-950/85 p-1 backdrop-blur">
            <button onClick={() => zoomCenter(1.5)} aria-label="Приблизить" className="flex h-10 w-10 items-center justify-center text-ice-100 hover:bg-night-700"><Icon name="plus" className="h-4 w-4" /></button>
            <button onClick={() => zoomCenter(1 / 1.5)} aria-label="Отдалить" className="flex h-10 w-10 items-center justify-center text-ice-100 hover:bg-night-700"><span className="block h-px w-3.5 bg-current" /></button>
            <button onClick={() => setView({ k: 1, x: 0, y: 0 })} aria-label="Сбросить вид" className="flex h-10 w-10 items-center justify-center font-mono text-[10px] text-ice-300 hover:bg-night-700">1:1</button>
          </div>
        <div className="hud pointer-events-none absolute bottom-3 left-3 right-16 flex w-fit flex-wrap gap-x-4 gap-y-1 bg-night-950/85 px-3 py-2 backdrop-blur">
          <span>Масштаб <span className="text-ice-100">×{view.k.toFixed(1)}</span></span>
          <span>Квадрат <span className="tabular-nums text-ice-100">{hover ? `${grid(hover[0])} ${grid(hover[1])}` : "— —"}</span></span>
          {tool === "ruler" && <span className="text-flare-400">{ruler.length < 2 ? `Точка ${ruler.length + 1} из 2` : fmtDist(dist)}</span>}
          {tool === "mark" && <span className="text-flare-400">Кликните, чтобы поставить метку</span>}
        </div>

        {/* карточка выбранной локации */}
        {selected && (
          <div className="panel absolute right-3 top-16 w-[min(320px,calc(100%-24px))] p-5 shadow-2xl" role="dialog" aria-label={selected.name}>
            <button onClick={() => setSelected(null)} aria-label="Закрыть" className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center text-ice-500 hover:text-ice-50"><Icon name="x" className="h-4 w-4" /></button>
            <p className="hud" style={{ color: TYPES[selected.type].color }}>{TYPES[selected.type].one}</p>
            <h3 className="mt-2 pr-8 font-display text-lg font-bold uppercase leading-tight text-ice-50">{selected.name}</h3>
            <p className="mt-2 text-sm text-ice-300">{selected.note}</p>
            <dl className="hud mt-4 grid grid-cols-2 gap-3 border-t border-night-600 pt-4">
              <div><dt>Квадрат</dt><dd className="mt-1 text-ice-100">{grid(selected.x)} {grid(selected.y)}</dd></div>
              {selected.loot && <div><dt>Лут</dt><dd className="mt-1 text-ice-100">{selected.loot}</dd></div>}
            </dl>
          </div>
        )}
      </div>

      {/* ПАНЕЛЬ */}
      <aside className="flex flex-col gap-4">
        <div className="panel p-5">
          <label htmlFor="map-search" className="hud">Поиск локации</label>
          <input id="map-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Например, Березино"
            className="mt-3 h-11 w-full bg-night-950 px-3 text-base text-ice-50 placeholder:text-ice-700 ring-1 ring-inset ring-night-600 focus:outline-none focus:ring-flare-500" />
          {found.length > 0 && (
            <ul className="mt-2 max-h-56 overflow-auto">
              {found.map((l) => (
                <li key={l.id}>
                  <button onClick={() => { flyTo(l); setQuery(""); }} className="flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left text-sm text-ice-300 hover:bg-night-800 hover:text-ice-50">
                    {l.name}<span className="h-2 w-2 shrink-0" style={{ background: TYPES[l.type].color }} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query.trim() && !found.length && <p className="mt-3 text-sm text-ice-500">Ничего не найдено</p>}
        </div>

        <div className="panel p-5">
          <p className="hud mb-3">Слои</p>
          <div className="grid gap-1">
            {(Object.keys(TYPES) as MapLocationType[]).map((t) => {
              const n = locations.filter((l) => l.type === t).length;
              return (
                <button key={t} onClick={() => setLayers((s) => ({ ...s, [t]: !s[t] }))} aria-pressed={layers[t]}
                  className={clsx("flex h-10 items-center gap-3 px-2 text-left text-sm transition-colors hover:bg-night-800", layers[t] ? "text-ice-100" : "text-ice-700")}>
                  <span className="flex h-4 w-4 items-center justify-center ring-1 ring-inset" style={{ background: layers[t] ? TYPES[t].color : "transparent", boxShadow: `inset 0 0 0 1px ${TYPES[t].color}` }}>
                    {layers[t] && <Icon name="check" className="h-3 w-3 text-night-950" />}
                  </span>
                  <span className="flex-1">{TYPES[t].label}</span>
                  <span className="hud">{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="hud">Мои метки</p>
            <button onClick={() => setTool("mark")} className="hud text-flare-400 hover:text-flare-300">+ Добавить</button>
          </div>
          {marks.length === 0 ? (
            <p className="text-sm text-ice-500">Выберите инструмент «Метка» и кликните по карте — отметьте базу, тайник или точку сбора.</p>
          ) : (
            <ul className="grid gap-1">
              {marks.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <button onClick={() => setView(clampView({ k: 4, x: S / 2 - m.x * 4, y: S / 2 - m.y * 4 }))} className="flex flex-1 items-center justify-between px-2 py-2 text-left text-sm text-ice-300 hover:bg-night-800 hover:text-ice-50">
                    {m.name}<span className="hud">{grid(m.x)} {grid(m.y)}</span>
                  </button>
                  <button onClick={() => removeMark(m.id)} aria-label={`Удалить ${m.name}`} className="flex h-9 w-9 items-center justify-center text-ice-500 hover:text-flare-400"><Icon name="x" className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-xs leading-relaxed text-ice-700">Схема упрощённая, расположение объектов приблизительное. Трейдеры и сейф-зоны — точки сервера DAYZHAM.</p>
      </aside>
    </div>
  );
}
