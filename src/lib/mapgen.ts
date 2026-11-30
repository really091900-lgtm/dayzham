/**
 * Геометрия и точки интереса для схемы Черноруси.
 * Всё детерминированное (одинаково на сервере и в браузере).
 * Единицы — километры: x на восток, y с севера на юг. Карта S × S.
 * Ключевые локации — в content/map.json; остальное (застройка, леса, колодцы, АЗС…) генерируется
 * от них и носит иллюстративный характер.
 */
import { rng } from "./scene";
import type { MapLocation } from "./types";

export const S = 15.36;
export type Pt = [number, number];

export type PoiCat =
  | "city" | "town" | "village"
  | "military" | "airfield" | "police" | "medical" | "industrial" | "hunting"
  | "gas" | "well"
  | "trader" | "safezone";

export type Poi = { id: string; cat: PoiCat; x: number; y: number; name: string; note: string; tier?: string };

/* ---------- побережье ---------- */
const COAST: Pt[] = [
  [15.36, 0.3], [14.6, 1.0], [14.3, 2.3], [13.6, 3.5], [13.0, 4.5], [12.6, 5.7], [13.0, 6.8], [13.3, 7.6], [14.0, 9.2],
  [13.6, 10.3], [13.0, 11.4], [12.3, 12.1], [11.5, 12.8], [10.4, 13.5], [9.2, 13.3], [8.0, 13.0], [6.6, 13.3], [4.5, 13.6], [2.0, 13.7], [0, 13.9],
];
export function jagged(pts: Pt[], seed: number, amp = 0.09, n = 6): Pt[] {
  const r = rng(seed), out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const nx = -(y2 - y1), ny = x2 - x1, len = Math.hypot(nx, ny) || 1;
    for (let k = 0; k < n; k++) {
      const t = k / n, j = k === 0 ? 0 : (r() - 0.5) * 2 * amp;
      out.push([x1 + (x2 - x1) * t + (nx / len) * j, y1 + (y2 - y1) * t + (ny / len) * j]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const coast = jagged(jagged(COAST, 11, 0.12), 12, 0.03, 3);
export const LAND_PTS: Pt[] = [[0, 0], ...coast];
export const toPath = (pts: Pt[], close = false) => "M" + pts.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join(" L") + (close ? " Z" : "");
export const LAND = toPath(LAND_PTS, true);

export function onLand([x, y]: Pt, poly = LAND_PTS) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function blob(cx: number, cy: number, rad: number, seed: number, stretch = 1.3, n = 20) {
  const r = rng(Math.floor(seed * 1000) + 7), ph = r() * 6, pts: string[] = [];
  for (let k = 0; k < n; k++) {
    const t = (k / n) * Math.PI * 2;
    const w = rad * (0.78 + 0.22 * Math.sin(3 * t + ph) + r() * 0.14);
    pts.push(`${(cx + Math.cos(t) * w * stretch).toFixed(3)} ${(cy + Math.sin(t) * w).toFixed(3)}`);
  }
  return "M" + pts.join(" L") + " Z";
}

export const ISLAND = blob(13.6, 12.6, 0.3, 5);
export const LAKES = [blob(11.3, 10.4, 0.26, 8), blob(6.4, 11.8, 0.12, 9), blob(9.0, 4.6, 0.2, 10), blob(4.0, 4.0, 0.1, 11), blob(7.6, 3.6, 0.14, 12)];

export const RIVERS: string[] = [
  [[9.0, 4.6], [9.3, 6.0], [9.8, 7.8], [10.2, 9.5], [10.6, 11.5], [10.9, 13.4]],
  [[5.6, 7.0], [6.0, 9.0], [6.3, 11.0], [6.5, 13.3]],
  [[3.2, 8.0], [3.0, 10.0], [2.4, 12.0], [2.2, 13.7]],
  [[11.3, 10.4], [12.0, 11.0], [12.6, 11.9]],
  [[7.6, 3.6], [8.6, 3.0], [9.8, 1.4]],
].map((p, i) => toPath(jagged(p as Pt[], 70 + i, 0.08, 5)));

export const RAIL = toPath(jagged([
  [0.6, 13.5], [3.6, 13.25], [6.7, 12.75], [8.0, 12.55], [10.4, 13.05], [12.0, 11.75], [12.9, 10.8], [13.25, 9.0], [12.75, 7.4],
  [12.3, 5.9], [11.9, 4.2], [11.6, 2.6], [11.45, 0.9], [11.4, 0],
], 90, 0.03, 4));

/* ---------- рельеф ---------- */
const HILL_C: [number, number, number, number][] = [
  [4.2, 8.6, 9, 0.16], [9.0, 10.2, 7, 0.17], [10.0, 4.0, 9, 0.2], [2.4, 3.5, 8, 0.22], [7.2, 5.6, 6, 0.18], [5.4, 2.0, 7, 0.2], [12.6, 3.2, 5, 0.15], [7.8, 9.0, 5, 0.14],
];
export const CONTOURS: { d: string; major: boolean }[] = HILL_C.flatMap(([x, y, n, st], h) =>
  Array.from({ length: n }, (_, i) => ({ d: blob(x, y, st * (i + 1), h * 10 + i * 0.37, 1.35, 28), major: i % 4 === 3 })),
);

/* ---------- дороги ---------- */
export const ROADS_MAIN = [
  ["kamenka", "komarovo", "balota", "chernogorsk", "prigorodki", "elektro", "kamyshovo", "tulga", "solnichniy", "nizhnoye", "berezino", "svetlojarsk", "novodmitrovsk"],
  ["chernogorsk", "nadezhdino", "vyshnoye", "stary", "kabanino", "vybor", "nwaf"],
  ["vybor", "nwaf", "grishino", "gvozdno", "severograd", "krasnostav", "krasnostav-af", "svetlojarsk"],
];
export const ROADS_MINOR = [
  ["kamenka", "pavlovo", "zelenogorsk", "pustoshka", "vybor"],
  ["zelenogorsk", "kozlovka", "nadezhdino"],
  ["elektro", "staroye", "shakhovka", "gorka", "polana", "orlovets", "nizhnoye"],
  ["stary", "novy", "guglovo", "gorka", "dubrovka", "krasnostav"],
  ["mogilevka", "guglovo"], ["chernogorsk", "mogilevka", "staroye", "msta", "kamyshovo"],
  ["polana", "dolina", "berezino"], ["pustoshka", "myshkino", "tisy"], ["novy", "grishino"], ["severograd", "pobeda", "novodmitrovsk"],
];

/* ---------- генерация от локаций ---------- */
export function generate(locs: MapLocation[]) {
  const r = rng(2026);
  const settl = locs.filter((l) => l.type === "city" || l.type === "town" || l.type === "village");
  const nearSettl = (x: number, y: number, d: number) => settl.some((l) => l.type !== "village" && Math.hypot(l.x - x, l.y - y) < d);

  // леса — кластеры пятен
  const forests: string[] = [];
  for (let c = 0; c < 46; c++) {
    const cx = 0.5 + r() * 13, cy = 0.5 + r() * 12.6;
    if (!onLand([cx, cy])) continue;
    const n = 4 + Math.floor(r() * 7);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 1.6, y = cy + (r() - 0.5) * 1.2;
      if (!onLand([x, y]) || nearSettl(x, y, 0.55)) continue;
      forests.push(blob(x, y, 0.22 + r() * 0.42, c * 13 + i));
    }
  }

  // поля — повернутые прямоугольники у деревень
  const fields: string[] = [];
  for (const l of settl) {
    const n = l.type === "village" ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI, d = 0.35 + r() * 0.5;
      const cx = l.x + Math.cos(a * 2) * d, cy = l.y + Math.sin(a * 2) * d;
      if (!onLand([cx, cy])) continue;
      const w = 0.2 + r() * 0.25, h = 0.12 + r() * 0.15, c = Math.cos(a), s = Math.sin(a);
      const pts: Pt[] = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([px, py]) => [cx + px * c - py * s, cy + px * s + py * c]);
      fields.push(toPath(pts, true));
    }
  }

  // застройка — один path из прямоугольников
  let buildings = "";
  for (const l of settl) {
    const n = l.type === "city" ? 90 : l.type === "town" ? 36 : 12;
    const rad = l.type === "city" ? 0.5 : l.type === "town" ? 0.28 : 0.16;
    const ang = r() * Math.PI;
    for (let i = 0; i < n; i++) {
      const d = Math.sqrt(r()) * rad, t = r() * Math.PI * 2;
      const cx = l.x + Math.cos(t) * d * 1.2, cy = l.y + Math.sin(t) * d;
      if (!onLand([cx, cy])) continue;
      const w = 0.012 + r() * 0.03, h = 0.01 + r() * 0.02, a = ang + (r() < 0.5 ? 0 : Math.PI / 2), c = Math.cos(a), s = Math.sin(a);
      const pts: Pt[] = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([px, py]) => [cx + px * c - py * s, cy + px * s + py * c]);
      buildings += toPath(pts, true);
    }
  }

  // точки интереса
  const pois: Poi[] = locs.map((l) => ({ id: l.id, cat: l.type as PoiCat, x: l.x, y: l.y, name: l.name, note: l.note, tier: l.loot }));
  const off = (l: MapLocation, d: number): Pt => { const t = r() * Math.PI * 2, k = d * (0.4 + r() * 0.6); return [l.x + Math.cos(t) * k, l.y + Math.sin(t) * k]; };
  const add = (cat: PoiCat, l: MapLocation, d: number, name: string, note: string, tier?: string) => {
    let p = off(l, d);
    for (let i = 0; i < 6 && !onLand(p); i++) p = off(l, d * 0.6);
    if (onLand(p)) pois.push({ id: `${cat}-${l.id}-${pois.length}`, cat, x: p[0], y: p[1], name, note, tier });
  };
  settl.forEach((l, i) => {
    const big = l.type === "city", mid = l.type === "town";
    if (big || (mid && i % 2 === 0)) add("police", l, big ? 0.3 : 0.15, `Полиция — ${l.name}`, "Пистолеты, дубинки, бронежилеты, рации.", "Средний");
    if (big || (mid && i % 3 === 0)) add("medical", l, big ? 0.35 : 0.15, `${big ? "Больница" : "Медпункт"} — ${l.name}`, "Бинты, антибиотики, капельницы, морфин.", big ? "Высокий" : "Средний");
    if (big || mid) add("gas", l, big ? 0.6 : 0.35, `АЗС — ${l.name}`, "Канистры, инструменты, запчасти для транспорта.", "Низкий");
    if (big) for (let k = 0; k < 2; k++) add("industrial", l, 0.6, `Промзона — ${l.name}`, "Инструменты, гвозди, доски, детали для базы.", "Средний");
    if (l.type === "village" || mid) add("well", l, 0.12, `Колодец — ${l.name}`, "Питьевая вода. Наполни флягу.");
  });
  locs.filter((l) => /Полана|Солнечный|Орловец/.test(l.name)).forEach((l) => add("industrial", l, 0.3, `Фабрика — ${l.name}`, "Инструменты и стройматериалы.", "Средний"));
  // охотничьи вышки и военные палатки — в лесах
  for (let i = 0, made = 0; made < 46 && i < 900; i++) {
    const x = 0.6 + r() * 12.8, y = 0.6 + r() * 12.4;
    if (!onLand([x, y]) || nearSettl(x, y, 0.8)) continue;
    pois.push({ id: `hunt-${made}`, cat: "hunting", x, y, name: "Охотничья вышка", note: "Охотничьи ружья, оптика, камуфляж.", tier: "Средний" });
    made++;
  }
  for (let i = 0, made = 0; made < 10 && i < 900; i++) {
    const x = 1 + r() * 11.5, y = 1 + r() * 11;
    if (!onLand([x, y]) || nearSettl(x, y, 1.2)) continue;
    pois.push({ id: `tent-${made}`, cat: "military", x, y, name: "Военные палатки", note: "Армейская одежда, патроны, иногда автоматы.", tier: "Высокий" });
    made++;
  }
  return { forests, fields, buildings, pois };
}
