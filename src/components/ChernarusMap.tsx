"use client";
/**
 * Интерактивная карта Черноруси в стиле топографических DayZ-карт.
 * Своя векторная отрисовка (без чужих тайлов): побережье, леса, поля, рельеф, реки, дороги, ж/д, застройка, точки лута.
 */
import clsx from "clsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./Icon";
import {
  S, LAND, ISLAND, LAKES, RIVERS, RAIL, CONTOURS, ROADS_MAIN, ROADS_MINOR, generate,
  type Poi, type PoiCat, type Pt,
} from "@/lib/mapgen";
import type { MapLocation } from "@/lib/types";

const MIN = 1, MAX = 24;
type Theme = "topo" | "night";
type Tool = "pan" | "ruler" | "mark";
type UserMark = { id: string; name: string; x: number; y: number };

const PAL = {
  topo: {
    sea: "#9cc6d9", wave: "#8ab8cd", land: "#ebe7d4", coast: "#6f9fb6", forest: "#b8d29e", field: "#f2e8c0", contour: "#c6b08a", contourMajor: "#ab9165",
    water: "#86bcd6", roadMain: "#f5c056", roadMainEdge: "#a77a22", road: "#ffffff", roadEdge: "#999999", rail: "#3d3d3d", building: "#a8836f",
    grid: "rgba(30,30,30,.16)", gridText: "#4a4a4a", label: "#1d2126", halo: "rgba(255,255,255,.92)", badgeEdge: "#ffffff",
  },
  night: {
    sea: "#0a1a26", wave: "#14304a", land: "#141c24", coast: "#3a4a5b", forest: "#16271f", field: "#1b2420", contour: "#2a3644", contourMajor: "#3a4a5b",
    water: "#12324a", roadMain: "#7a8a99", roadMainEdge: "#0b1016", road: "#4c5a68", roadEdge: "#0b1016", rail: "#7a8a99", building: "#3a4a5b",
    grid: "rgba(180,195,208,.07)", gridText: "#7a8a99", label: "#e6edf3", halo: "rgba(6,8,11,.9)", badgeEdge: "#06080b",
  },
};

const CATS: Record<PoiCat, { label: string; one: string; color: string; group: string; minK: number }> = {
  city: { label: "Города", one: "Город", color: "#1d2126", group: "Населённые пункты", minK: 1 },
  town: { label: "Посёлки", one: "Посёлок", color: "#3b4148", group: "Населённые пункты", minK: 1 },
  village: { label: "Деревни", one: "Деревня", color: "#5b6168", group: "Населённые пункты", minK: 1 },
  military: { label: "Военные объекты", one: "Военный объект", color: "#d11f2a", group: "Лут", minK: 1 },
  airfield: { label: "Аэродромы", one: "Аэродром", color: "#7c3aed", group: "Лут", minK: 1 },
  police: { label: "Полиция", one: "Полиция", color: "#2563eb", group: "Лут", minK: 1.8 },
  medical: { label: "Медицина", one: "Медицина", color: "#e11d48", group: "Лут", minK: 1.8 },
  industrial: { label: "Промзоны", one: "Промзона", color: "#64748b", group: "Лут", minK: 1.8 },
  hunting: { label: "Охотничьи вышки", one: "Охотничья вышка", color: "#92400e", group: "Лут", minK: 2.4 },
  gas: { label: "АЗС", one: "АЗС", color: "#d97706", group: "Инфраструктура", minK: 1.5 },
  well: { label: "Колодцы", one: "Колодец", color: "#0891b2", group: "Инфраструктура", minK: 2.6 },
  trader: { label: "Трейдеры", one: "Трейдер", color: "#16a34a", group: "Сервер DAYZHAM", minK: 1 },
  safezone: { label: "Сейф-зоны", one: "Сейф-зона", color: "#10b981", group: "Сервер DAYZHAM", minK: 1 },
};
const GROUPS = ["Населённые пункты", "Лут", "Инфраструктура", "Сервер DAYZHAM"];
const SETTL: PoiCat[] = ["city", "town", "village"];

/** Глиф внутри значка (координаты −5…5) */
function Glyph({ cat }: { cat: PoiCat }) {
  const w = { fill: "#fff" };
  switch (cat) {
    case "police": return <path {...w} d="M0 -4.5 L4 -3 V0.5 C4 3 2 4.3 0 5 C-2 4.3 -4 3 -4 0.5 V-3 Z" />;
    case "medical": return <path {...w} d="M-1.3 -4 H1.3 V-1.3 H4 V1.3 H1.3 V4 H-1.3 V1.3 H-4 V-1.3 H-1.3 Z" />;
    case "gas": return <path {...w} d="M0 -4.5 C2 -1.5 3.5 0.3 3.5 2 A3.5 3.5 0 0 1 -3.5 2 C-3.5 0.3 -2 -1.5 0 -4.5 Z" />;
    case "industrial": return <path {...w} d="M-4.5 4 V-1 L-1.5 1 V-1 L1.5 1 V-4 H4.5 V4 Z" />;
    case "hunting": return <path d="M-3 -4.5 H3 L2 -1.5 H-2 Z M-1.6 -1.5 L-3 4.5 M1.6 -1.5 L3 4.5 M-2.3 1.6 H2.3" stroke="#fff" strokeWidth="1.3" fill="#fff" />;
    case "well": return <><circle r="3.2" fill="none" stroke="#fff" strokeWidth="1.5" /><circle r="1.1" fill="#fff" /></>;
    case "military": return <path {...w} d="M0 -4.8 L1.2 -1.4 H4.7 L1.9 0.7 L3 4.2 L0 2.1 L-3 4.2 L-1.9 0.7 L-4.7 -1.4 H-1.2 Z" />;
    case "airfield": return <path {...w} d="M0 -5 L1 -1.5 L5 0.6 V1.6 L1 0.6 L0.8 3.4 L2.2 4.4 V5 L0 4.4 L-2.2 5 V4.4 L-0.8 3.4 L-1 0.6 L-5 1.6 V0.6 L-1 -1.5 Z" />;
    case "trader": return <text y="3.6" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="Manrope, sans-serif">₽</text>;
    default: return null;
  }
}
function Badge({ cat, edge, r = 8 }: { cat: PoiCat; edge: string; r?: number }) {
  const c = CATS[cat].color;
  if (cat === "safezone") return <><circle r="26" fill={c} fillOpacity=".14" stroke={c} strokeWidth="2" strokeDasharray="5 4" /><circle r="5" fill={c} stroke={edge} strokeWidth="1.5" /></>;
  const sq = cat === "military" || cat === "airfield" || cat === "trader";
  return (
    <>
      {sq ? <rect x={-r} y={-r} width={r * 2} height={r * 2} rx="3" fill={c} stroke={edge} strokeWidth="1.5" /> : <circle r={r} fill={c} stroke={edge} strokeWidth="1.5" />}
      <g transform={`scale(${r / 8})`}><Glyph cat={cat} /></g>
    </>
  );
}

const gameXZ = (x: number, y: number) => `${Math.round(x * 1000)} / ${Math.round((S - y) * 1000)}`;
const fmtDist = (km: number) => (km < 1 ? `${Math.round(km * 1000)} м` : `${km.toFixed(2)} км`);
const STORE = "dayzham-map-marks";
const loadMarks = (): UserMark[] => { try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch { return []; } };
const saveMarks = (m: UserMark[]) => { try { localStorage.setItem(STORE, JSON.stringify(m)); } catch {} };

export function ChernarusMap({ locations }: { locations: MapLocation[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ w: 900, h: 700 });
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const [theme, setTheme] = useState<Theme>("topo");
  const [on, setOn] = useState<Record<PoiCat, boolean>>(() => Object.fromEntries(Object.keys(CATS).map((c) => [c, true])) as Record<PoiCat, boolean>);
  const [sel, setSel] = useState<Poi | null>(null);
  const [tool, setTool] = useState<Tool>("pan");
  const [ruler, setRuler] = useState<Pt[]>([]);
  const [marks, setMarks] = useState<UserMark[]>([]);
  const [query, setQuery] = useState("");
  const [panel, setPanel] = useState(true);
  const drag = useRef<{ id: number; sx: number; sy: number; p: Pt; v: typeof view; moved: boolean } | null>(null);
  const pointers = useRef(new Map<number, Pt>());
  const pinch = useRef<{ d: number; v: typeof view; mid: Pt } | null>(null);

  const P = PAL[theme];
  const gen = useMemo(() => generate(locations), [locations]);
  const byId = useMemo(() => Object.fromEntries(locations.map((l) => [l.id, l])), [locations]);
  const road = useCallback((ids: string[]) => {
    const pts = ids.map((i) => byId[i]).filter(Boolean);
    return pts.length > 1 ? "M" + pts.map((p) => `${p.x} ${p.y}`).join(" L") : "";
  }, [byId]);
  const counts = useMemo(() => {
    const c = {} as Record<PoiCat, number>;
    for (const p of gen.pois) c[p.cat] = (c[p.cat] || 0) + 1;
    return c;
  }, [gen.pois]);

  useEffect(() => {
    setMarks(loadMarks());
    if (window.innerWidth < 900) setPanel(false);
  }, []);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const side = Math.min(box.w, box.h) || 700;
  const offX = (box.w - side) / 2, offY = (box.h - side) / 2;
  const u = S / side / view.k; // 1 экранный px в км
  const dense = side < 600;
  const mk = u * (dense ? 0.8 : 1);

  const toSvg = useCallback((cx: number, cy: number): Pt => {
    const el = svgRef.current!;
    const pt = el.createSVGPoint(); pt.x = cx; pt.y = cy;
    const p = pt.matrixTransform(el.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }, []);
  const toWorld = useCallback((cx: number, cy: number, v = view): Pt => {
    const [x, y] = toSvg(cx, cy);
    return [(x - v.x) / v.k, (y - v.y) / v.k];
  }, [toSvg, view]);
  const toScreen = (x: number, y: number): Pt => [offX + ((x * view.k + view.x) * side) / S, offY + ((y * view.k + view.y) * side) / S];

  const clampView = (v: typeof view) => {
    const k = Math.min(MAX, Math.max(MIN, v.k)), pad = S * 0.4;
    return { k, x: Math.min(pad, Math.max(S - S * k - pad, v.x)), y: Math.min(pad, Math.max(S - S * k - pad, v.y)) };
  };
  const zoomAt = useCallback((p: Pt, f: number, base = view) => {
    const k = Math.min(MAX, Math.max(MIN, base.k * f)), r = k / base.k;
    setView(clampView({ k, x: p[0] - (p[0] - base.x) * r, y: p[1] - (p[1] - base.y) * r }));
  }, [view]);
  const flyTo = (x: number, y: number, k = 5) => setView(clampView({ k, x: S / 2 - x * k, y: S / 2 - y * k }));

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoomAt(toSvg(e.clientX, e.clientY), Math.exp(-e.deltaY * 0.0018)); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, toSvg]);

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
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
    const [x, y] = toWorld(e.clientX, e.clientY);
    if (coordRef.current) coordRef.current.textContent = x >= 0 && y >= 0 && x <= S && y <= S ? gameXZ(x, y) : "— / —";
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      zoomAt(pinch.current.mid, Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.current.d, pinch.current.v);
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
      setMarks(next); saveMarks(next);
    } else setSel(null);
  };

  const visible = gen.pois.filter((p) => on[p.cat] && (SETTL.includes(p.cat) || view.k >= CATS[p.cat].minK || sel?.id === p.id));
  const labelK: Record<string, number> = dense ? { city: 1, town: 2.2, village: 3.4 } : { city: 1, town: 1.5, village: 2.6 };
  const q = query.trim().toLowerCase();
  const found = q ? gen.pois.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 10) : [];
  const dist = ruler.length === 2 ? Math.hypot(ruler[0][0] - ruler[1][0], ruler[0][1] - ruler[1][1]) : 0;
  const allOn = Object.values(on).every(Boolean);
  const selScreen = sel ? toScreen(sel.x, sel.y) : null;

  return (
    <div ref={wrapRef} className={clsx("relative h-[78vh] min-h-[560px] overflow-hidden rounded-3xl ring-1 ring-night-600", theme === "topo" ? "bg-[#9cc6d9]" : "bg-[#0a1a26]")}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${S} ${S}`}
        preserveAspectRatio="xMidYMid meet"
        className={clsx("absolute inset-0 h-full w-full touch-none select-none", tool === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair")}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="application" aria-label="Интерактивная карта Черноруси"
      >
        <defs>
          <clipPath id="cl-land"><path d={LAND} /><path d={ISLAND} /></clipPath>
          <pattern id="cl-waves" width="0.6" height="0.35" patternUnits="userSpaceOnUse">
            <path d="M0 .2 Q.15 .14 .3 .2 T.6 .2" fill="none" stroke={P.wave} strokeWidth=".012" />
          </pattern>
          <filter id="cl-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" floodOpacity=".35" /></filter>
        </defs>
        <rect x={-S * 2} y={-S * 2} width={S * 5} height={S * 5} fill={P.sea} />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <rect x={-S} y={-S} width={S * 3} height={S * 3} fill="url(#cl-waves)" />
          {/* мелководье */}
          <path d={LAND} fill="none" stroke={P.wave} strokeOpacity=".7" strokeWidth={0.35} strokeLinejoin="round" />
          <path d={LAND} fill={P.land} stroke={P.coast} strokeWidth={u * 1.6} />
          <path d={ISLAND} fill={P.land} stroke={P.coast} strokeWidth={u * 1.6} />
          <g clipPath="url(#cl-land)">
            {gen.fields.map((d, i) => <path key={i} d={d} fill={P.field} />)}
            {gen.forests.map((d, i) => <path key={i} d={d} fill={P.forest} />)}
            {CONTOURS.map((c, i) => <path key={i} d={c.d} fill="none" stroke={c.major ? P.contourMajor : P.contour} strokeOpacity={theme === "topo" ? 0.75 : 1} strokeWidth={u * (c.major ? 1.3 : 0.8)} />)}
            {RIVERS.map((d, i) => <path key={i} d={d} fill="none" stroke={P.water} strokeWidth={Math.max(u * 2, 0.025)} strokeLinecap="round" />)}
            {LAKES.map((d, i) => <path key={i} d={d} fill={P.water} />)}
            <path d={gen.buildings} fill={P.building} opacity={Math.min(1, Math.max(0, (view.k - 2) / 2))} />
            {ROADS_MINOR.map((r, i) => <path key={i} d={road(r)} fill="none" stroke={P.roadEdge} strokeWidth={u * 3.4} strokeLinejoin="round" strokeLinecap="round" />)}
            {ROADS_MINOR.map((r, i) => <path key={i} d={road(r)} fill="none" stroke={P.road} strokeWidth={u * 2} strokeLinejoin="round" strokeLinecap="round" />)}
            <path d={RAIL} fill="none" stroke={P.rail} strokeWidth={u * 3} />
            <path d={RAIL} fill="none" stroke={theme === "topo" ? "#fff" : "#141c24"} strokeWidth={u * 1.4} strokeDasharray={`${u * 6} ${u * 6}`} />
            {ROADS_MAIN.map((r, i) => <path key={i} d={road(r)} fill="none" stroke={P.roadMainEdge} strokeWidth={u * 5} strokeLinejoin="round" strokeLinecap="round" />)}
            {ROADS_MAIN.map((r, i) => <path key={i} d={road(r)} fill="none" stroke={P.roadMain} strokeWidth={u * 3.2} strokeLinejoin="round" strokeLinecap="round" />)}
          </g>
          {/* сетка 1 км */}
          <g stroke={P.grid} strokeWidth={u}>
            {Array.from({ length: 16 }, (_, i) => <g key={i}><line x1={i} y1={0} x2={i} y2={S} /><line x1={0} y1={i} x2={S} y2={i} /></g>)}
          </g>
          <g fill={P.gridText} fontFamily="JetBrains Mono, monospace" fontSize={u * 10} fontWeight="500">
            {Array.from({ length: 15 }, (_, i) => (
              <g key={i}>
                {i > 0 && <text x={i + 0.5} y={u * 14} textAnchor="middle">{String(i).padStart(3, "0")}</text>}
                <text x={u * 5} y={i + 0.5 + u * 3}>{String(15 - i - 1).padStart(3, "0")}</text>
              </g>
            ))}
          </g>

          {/* линейка */}
          {ruler.length > 0 && (
            <g>
              {ruler.length === 2 && (
                <>
                  <line x1={ruler[0][0]} y1={ruler[0][1]} x2={ruler[1][0]} y2={ruler[1][1]} stroke="#e5202b" strokeWidth={u * 2.5} strokeDasharray={`${u * 8} ${u * 5}`} strokeLinecap="round" />
                  <g transform={`translate(${(ruler[0][0] + ruler[1][0]) / 2} ${(ruler[0][1] + ruler[1][1]) / 2}) scale(${u})`}>
                    <rect x={-40} y={-28} width={80} height={22} rx="11" fill="#e5202b" />
                    <text y={-13} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#fff">{fmtDist(dist)}</text>
                  </g>
                </>
              )}
              {ruler.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={u * 5} fill="#fff" stroke="#e5202b" strokeWidth={u * 2.5} />)}
            </g>
          )}

          {/* точки */}
          {visible.filter((p) => !SETTL.includes(p.cat)).map((p) => (
            <g key={p.id} transform={`translate(${p.x} ${p.y}) scale(${mk})`} className="cursor-pointer" filter="url(#cl-shadow)"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => { e.stopPropagation(); if (tool === "pan") setSel(p); }}>
              <title>{p.name}</title>
              <circle r="14" fill="transparent" />
              {sel?.id === p.id && <circle r="15" fill="none" stroke="#e5202b" strokeWidth="2.5" className="animate-pulse2" />}
              <Badge cat={p.cat} edge={P.badgeEdge} />
            </g>
          ))}
          {/* населённые пункты: точка + подпись */}
          {visible.filter((p) => SETTL.includes(p.cat)).map((p) => {
            const big = p.cat === "city", lab = view.k >= labelK[p.cat];
            return (
              <g key={p.id} transform={`translate(${p.x} ${p.y}) scale(${mk})`} className="cursor-pointer"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => { e.stopPropagation(); if (tool === "pan") setSel(p); }}>
                <circle r="10" fill="transparent" />
                <circle r={big ? 4.5 : p.cat === "town" ? 3.5 : 2.5} fill={P.label} stroke={P.halo} strokeWidth="1.5" />
                {lab && (
                  <text y={big ? -9 : -7} textAnchor="middle" fill={sel?.id === p.id ? "#e5202b" : P.label} stroke={P.halo} strokeWidth="3.5" paintOrder="stroke"
                    fontFamily={big ? "Unbounded, sans-serif" : "Manrope, sans-serif"} fontWeight={big ? 800 : p.cat === "town" ? 700 : 600}
                    fontSize={big ? 13 : p.cat === "town" ? 11.5 : 10} letterSpacing={big ? 0.5 : 0} style={{ textTransform: big ? "uppercase" : "none" }}>
                    {p.name}
                  </text>
                )}
              </g>
            );
          })}
          {/* свои метки */}
          {marks.map((m) => (
            <g key={m.id} transform={`translate(${m.x} ${m.y}) scale(${mk})`} filter="url(#cl-shadow)">
              <path d="M0 0 C-2 -6 -9 -9 -9 -16 A9 9 0 1 1 9 -16 C9 -9 2 -6 0 0 Z" fill="#e5202b" stroke="#fff" strokeWidth="1.5" />
              <circle cy="-16" r="3.2" fill="#fff" />
              <text y="13" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Manrope, sans-serif" fill="#e5202b" stroke={P.halo} strokeWidth="3" paintOrder="stroke">{m.name}</text>
            </g>
          ))}
        </g>
      </svg>

      {/* всплывающая подсказка у точки */}
      {sel && selScreen && selScreen[0] > -50 && selScreen[0] < box.w + 50 && (
        <div className="pointer-events-none absolute z-20" style={{ left: selScreen[0], top: selScreen[1] }}>
          <div className="pointer-events-auto absolute bottom-4 left-1/2 w-[260px] -translate-x-1/2 animate-rise rounded-2xl bg-night-900/95 p-4 shadow-2xl ring-1 ring-night-600 backdrop-blur" role="dialog" aria-label={sel.name}>
            <button onClick={() => setSel(null)} aria-label="Закрыть" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-ice-500 hover:bg-night-700 hover:text-ice-50"><Icon name="x" className="h-4 w-4" /></button>
            <p className="hud flex items-center gap-2" style={{ color: SETTL.includes(sel.cat) ? undefined : CATS[sel.cat].color }}>
              <span className="h-2 w-2 rounded-full" style={{ background: SETTL.includes(sel.cat) ? "#e6edf3" : CATS[sel.cat].color }} />{CATS[sel.cat].one}
            </p>
            <h3 className="mt-2 pr-6 font-display text-base font-bold uppercase leading-tight text-ice-50">{sel.name}</h3>
            <p className="mt-1.5 text-sm text-ice-300">{sel.note}</p>
            <dl className="hud mt-3 flex gap-6 border-t border-night-600 pt-3">
              <div><dt>X / Z</dt><dd className="mt-1 text-ice-100">{gameXZ(sel.x, sel.y)}</dd></div>
              {sel.tier && <div><dt>Лут</dt><dd className="mt-1 text-ice-100">{sel.tier}</dd></div>}
            </dl>
          </div>
        </div>
      )}

      {/* левая панель */}
      <button onClick={() => setPanel((v) => !v)} className={clsx("absolute left-3 top-3 z-30 flex h-11 items-center gap-2 rounded-xl bg-night-950/90 px-4 font-display text-[11px] font-semibold uppercase tracking-wider text-ice-100 shadow-lg ring-1 ring-night-600 backdrop-blur transition-all hover:ring-flare-500", panel && "lg:hidden")} aria-expanded={panel}>
        <Icon name={panel ? "x" : "menu"} className="h-4 w-4" />{panel ? "Закрыть" : "Слои"}
      </button>
      <aside className={clsx("absolute bottom-3 left-3 top-3 z-20 flex w-[min(320px,calc(100%-24px))] flex-col overflow-hidden rounded-2xl bg-night-950/95 shadow-2xl ring-1 ring-night-600 backdrop-blur-xl transition-all duration-500 max-lg:top-16",
        panel ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-[110%] opacity-0")}>
        <div className="border-b border-night-700 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="hud text-flare-400">Карта</p>
              <p className="font-display text-lg font-black uppercase text-ice-50">Чернорусь</p>
            </div>
            <button onClick={() => setPanel(false)} className="hidden h-9 w-9 items-center justify-center rounded-lg text-ice-500 hover:bg-night-700 hover:text-ice-50 lg:flex" aria-label="Скрыть панель"><Icon name="x" className="h-4 w-4" /></button>
          </div>
          <div className="relative mt-3">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск: город, АЗС, полиция…" aria-label="Поиск по карте"
              className="h-11 w-full rounded-xl bg-night-900 px-3 text-base text-ice-50 ring-1 ring-inset ring-night-600 placeholder:text-ice-700 focus:outline-none focus:ring-flare-500" />
            {found.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-auto rounded-xl bg-night-900 p-1 shadow-2xl ring-1 ring-night-600">
                {found.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => { setOn((s) => ({ ...s, [p.cat]: true })); setSel(p); flyTo(p.x, p.y, Math.max(4, CATS[p.cat].minK + 1)); setQuery(""); if (window.innerWidth < 900) setPanel(false); }}
                      className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-ice-300 hover:bg-night-800 hover:text-ice-50">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SETTL.includes(p.cat) ? "#e6edf3" : CATS[p.cat].color }} />{p.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-night-900 p-1 ring-1 ring-inset ring-night-600">
            {(["topo", "night"] as Theme[]).map((t) => (
              <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t}
                className={clsx("h-9 rounded-lg font-display text-[11px] font-semibold uppercase tracking-wider transition-all", theme === t ? "bg-flare-500 text-white shadow" : "text-ice-500 hover:text-ice-100")}>
                {t === "topo" ? "Топо" : "Ночь"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="hud">Слои</p>
            <button onClick={() => setOn(Object.fromEntries(Object.keys(CATS).map((c) => [c, !allOn])) as Record<PoiCat, boolean>)} className="hud text-flare-400 hover:text-flare-300">{allOn ? "Скрыть всё" : "Показать всё"}</button>
          </div>
          {GROUPS.map((g) => (
            <div key={g} className="mb-3">
              <p className="px-1 pb-1 pt-2 text-xs font-semibold text-ice-500">{g}</p>
              {(Object.keys(CATS) as PoiCat[]).filter((c) => CATS[c].group === g).map((c) => (
                <button key={c} onClick={() => setOn((s) => ({ ...s, [c]: !s[c] }))} aria-pressed={on[c]}
                  className={clsx("flex h-10 w-full items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors hover:bg-night-800", on[c] ? "text-ice-100" : "text-ice-700")}>
                  <svg viewBox="-12 -12 24 24" className={clsx("h-6 w-6 shrink-0 transition-opacity", !on[c] && "opacity-30")} aria-hidden>
                    {SETTL.includes(c) ? <circle r={c === "city" ? 5 : c === "town" ? 4 : 3} fill="#e6edf3" /> : c === "safezone" ? <><circle r="9" fill="#10b981" fillOpacity=".2" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 2" /><circle r="3" fill="#10b981" /></> : <Badge cat={c} edge="#06080b" r={9} />}
                  </svg>
                  <span className="flex-1">{CATS[c].label}</span>
                  <span className="hud tabular-nums">{counts[c] || 0}</span>
                  <span className={clsx("relative h-5 w-9 shrink-0 rounded-full transition-colors", on[c] ? "bg-flare-500" : "bg-night-700")}>
                    <span className={clsx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on[c] ? "left-[18px]" : "left-0.5")} />
                  </span>
                </button>
              ))}
            </div>
          ))}
          <div className="mb-2 mt-4 flex items-center justify-between px-1">
            <p className="hud">Мои метки</p>
            <button onClick={() => setTool("mark")} className="hud text-flare-400 hover:text-flare-300">+ Добавить</button>
          </div>
          {marks.length === 0 ? (
            <p className="px-1 text-sm text-ice-500">Инструмент «Метка» — и клик по карте. Отметь базу, тайник или точку сбора.</p>
          ) : marks.map((m) => (
            <div key={m.id} className="flex items-center gap-1">
              <button onClick={() => flyTo(m.x, m.y, 6)} className="flex flex-1 items-center justify-between rounded-lg px-2 py-2 text-left text-sm text-ice-300 hover:bg-night-800 hover:text-ice-50">
                {m.name}<span className="hud">{gameXZ(m.x, m.y)}</span>
              </button>
              <button onClick={() => { const n = marks.filter((x) => x.id !== m.id); setMarks(n); saveMarks(n); }} aria-label={`Удалить ${m.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-ice-500 hover:text-flare-400"><Icon name="x" className="h-4 w-4" /></button>
            </div>
          ))}
          <p className="mt-6 px-1 text-xs leading-relaxed text-ice-700">Схема упрощённая: расположение объектов и лута приблизительное. Трейдеры и сейф-зоны — точки сервера DAYZHAM.</p>
        </div>
      </aside>

      {/* инструменты — справа сверху, зум — справа снизу */}
      <div className="absolute right-3 top-3 z-10 flex gap-1 rounded-xl bg-night-950/90 p-1 shadow-lg ring-1 ring-night-600 backdrop-blur" role="toolbar" aria-label="Инструменты">
        {([["pan", "Обзор", "crosshair"], ["ruler", "Линейка", "arrow"], ["mark", "Метка", "pin"]] as [Tool, string, string][]).map(([id, label, icon]) => (
          <button key={id} onClick={() => { setTool(id); if (id !== "ruler") setRuler([]); }} aria-pressed={tool === id} title={label}
            className={clsx("flex h-9 items-center gap-2 rounded-lg px-3 font-display text-[10px] font-semibold uppercase tracking-wider transition-all", tool === id ? "bg-flare-500 text-white" : "text-ice-300 hover:bg-night-800 hover:text-ice-50")}>
            <Icon name={icon} className="h-4 w-4" /><span className="hidden md:inline">{label}</span>
          </button>
        ))}
      </div>
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 rounded-xl bg-night-950/90 p-1 shadow-lg ring-1 ring-night-600 backdrop-blur">
        <button onClick={() => zoomAt([S / 2, S / 2], 1.6)} aria-label="Приблизить" className="flex h-10 w-10 items-center justify-center rounded-lg text-ice-100 hover:bg-night-700"><Icon name="plus" className="h-4 w-4" /></button>
        <button onClick={() => zoomAt([S / 2, S / 2], 1 / 1.6)} aria-label="Отдалить" className="flex h-10 w-10 items-center justify-center rounded-lg text-ice-100 hover:bg-night-700"><span className="block h-px w-3.5 bg-current" /></button>
        <button onClick={() => setView({ k: 1, x: 0, y: 0 })} aria-label="Показать всю карту" className="flex h-10 w-10 items-center justify-center rounded-lg font-mono text-[10px] text-ice-300 hover:bg-night-700">1:1</button>
      </div>
      <div className={clsx("hud pointer-events-none absolute bottom-3 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-night-950/90 px-3 py-2 shadow-lg ring-1 ring-night-600 backdrop-blur transition-all duration-500", panel ? "left-3 lg:left-[344px]" : "left-3", panel && "max-lg:hidden")}>
        <span>×<span className="text-ice-100">{view.k.toFixed(1)}</span></span>
        <span>X / Z <span ref={coordRef} className="tabular-nums text-ice-100">— / —</span></span>
        {tool === "ruler" && <span className="text-flare-400">{ruler.length < 2 ? `Точка ${ruler.length + 1} из 2` : fmtDist(dist)}</span>}
        {tool === "mark" && <span className="text-flare-400">Клик — поставить метку</span>}
      </div>
    </div>
  );
}
