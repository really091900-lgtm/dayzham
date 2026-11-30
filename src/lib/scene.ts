/** Детерминированные генераторы для декоративной графики (одинаково на сервере и клиенте). */
export function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** Топографические линии рельефа вокруг точки (cx, cy). */
export function contours(cx: number, cy: number, count: number, step: number, seed = 1) {
  const out: string[] = [];
  for (let i = 1; i <= count; i++) {
    const r = i * step;
    const pts: string[] = [];
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * Math.PI * 2;
      const w = 1 + 0.14 * Math.sin(3 * t + seed) + 0.08 * Math.sin(5 * t + i * 0.35 + seed * 2) + 0.05 * Math.cos(7 * t - i * 0.2);
      pts.push(`${(cx + Math.cos(t) * r * w * 1.25).toFixed(1)},${(cy + Math.sin(t) * r * w).toFixed(1)}`);
    }
    out.push("M" + pts.join("L") + "Z");
  }
  return out;
}

/** Силуэт горного хребта шириной w. */
export function ridge(w: number, h: number, base: number, amp: number, seed: number, step = 40) {
  const r = rng(seed);
  let d = `M0 ${h} L0 ${base}`;
  for (let x = 0; x <= w; x += step) d += ` L${x} ${(base - r() * amp).toFixed(0)}`;
  return d + ` L${w} ${h} Z`;
}
