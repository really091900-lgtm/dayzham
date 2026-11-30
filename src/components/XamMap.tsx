"use client";
/**
 * Встроенная интерактивная карта XAM DayZ Map (https://dayz.xam.nu) — реальная карта Черноруси
 * со спутником/топо, лутом по зданиям, транспортом и т.д. Карта принадлежит XAM, мы встраиваем её
 * с указанием источника. Ссылка вида /chernarusplus#location=X;Z;ZOOM открывает нужную точку.
 */
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { ServerPoint } from "@/lib/types";

const BASE = "https://dayz.xam.nu/chernarusplus";
const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
const TYPES: Record<ServerPoint["type"], { label: string; color: string }> = {
  trader: { label: "Трейдер", color: "#22d68f" },
  safezone: { label: "Сейф-зона", color: "#5ff0b0" },
  event: { label: "Ивент", color: "#e5202b" },
};
const urlFor = (p?: ServerPoint) => (p ? `${BASE}#location=${p.x};${p.z};5` : BASE);

export function XamMap({ points }: { points: ServerPoint[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<ServerPoint | null>(null);
  const [nonce, setNonce] = useState(0); // перезагрузка iframe при смене точки
  const [loaded, setLoaded] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const go = (p: ServerPoint | null) => { setActive(p); setLoaded(false); setNonce((n) => n + 1); };
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else wrap.current?.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div ref={wrap} className={clsx("relative overflow-hidden bg-night-950 ring-1 ring-night-600", full ? "h-screen w-screen" : "h-[80vh] min-h-[560px] rounded-3xl")}>
        {IS_PREVIEW ? (
          <div className="grid-bg flex h-full flex-col items-center justify-center p-8 text-center">
            <Icon name="pin" className="h-14 w-14 text-flare-500" />
            <p className="mt-6 font-display text-2xl font-black uppercase text-ice-50 md:text-3xl">Карта Черноруси</p>
            <p className="mt-3 max-w-md text-ice-300">В этом превью встроенные карты сторонних сайтов заблокированы. На опубликованном сайте здесь будет полноценная интерактивная карта XAM.</p>
            <a href={urlFor(active ?? undefined)} target="_blank" rel="noopener noreferrer" className="shine mt-8 inline-flex items-center gap-2 rounded-xl bg-flare-500 px-6 py-3.5 font-display text-xs font-semibold uppercase tracking-wider text-white">
              Открыть карту <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <>
            <iframe
              key={nonce}
              src={urlFor(active ?? undefined)}
              title="Интерактивная карта Черноруси — XAM DayZ Map"
              className="absolute inset-0 h-full w-full border-0"
              allow="fullscreen; clipboard-write"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setLoaded(true)}
            />
            <div className={clsx("pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-night-950 transition-opacity duration-700", loaded ? "opacity-0" : "opacity-100")}>
              <div className="relative h-24 w-24 overflow-hidden rounded-full border border-night-600">
                <div className="absolute inset-0 animate-sweep" style={{ background: "conic-gradient(from 0deg, transparent, rgba(229,32,43,.6) 50deg, transparent 70deg)" }} />
                <div className="absolute inset-[30%] rounded-full border border-night-600" />
              </div>
              <p className="hud mt-5">Загрузка карты…</p>
            </div>
          </>
        )}
        <div className="absolute bottom-3 right-3 z-10 flex gap-1 rounded-xl bg-night-950/90 p-1 shadow-lg ring-1 ring-night-600 backdrop-blur">
          {!IS_PREVIEW && (
            <button onClick={toggleFull} className="flex h-9 items-center gap-2 rounded-lg px-3 font-display text-[10px] font-semibold uppercase tracking-wider text-ice-300 hover:bg-night-800 hover:text-ice-50">
              <Icon name={full ? "x" : "plus"} className="h-4 w-4" />{full ? "Выйти" : "На весь экран"}
            </button>
          )}
          <a href={urlFor(active ?? undefined)} target="_blank" rel="noopener noreferrer" className="flex h-9 items-center gap-2 rounded-lg px-3 font-display text-[10px] font-semibold uppercase tracking-wider text-ice-300 hover:bg-night-800 hover:text-ice-50">
            <Icon name="arrow" className="h-4 w-4 -rotate-45" />В новой вкладке
          </a>
        </div>
      </div>

      <aside className="flex flex-col gap-4">
        <div className="panel p-5">
          <p className="hud text-flare-400">Сервер DAYZHAM</p>
          <p className="mt-1 font-display text-lg font-black uppercase text-ice-50">Наши точки</p>
          <p className="mt-2 text-sm text-ice-500">Нажмите — карта перелетит к точке и отметит её.</p>
          <ul className="mt-4 grid gap-2">
            {points.map((p) => (
              <li key={p.id}>
                <button onClick={() => go(p)} aria-pressed={active?.id === p.id}
                  className={clsx("card-fx w-full rounded-xl p-4 text-left ring-1 ring-inset transition-colors", active?.id === p.id ? "bg-flare-500/10 ring-flare-500" : "bg-night-950/60 ring-night-600 hover:ring-night-500")}>
                  <span className="hud flex items-center gap-2" style={{ color: TYPES[p.type].color }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: TYPES[p.type].color }} />{TYPES[p.type].label}
                  </span>
                  <span className="mt-2 block font-display text-sm font-bold uppercase leading-snug text-ice-50">{p.name}</span>
                  <span className="mt-1 block text-sm text-ice-500">{p.note}</span>
                  <span className="hud mt-2 block text-ice-300">{p.x} / {p.z}</span>
                </button>
              </li>
            ))}
          </ul>
          {active && <button onClick={() => go(null)} className="hud mt-4 text-flare-400 hover:text-flare-300">Показать всю карту</button>}
        </div>
        <div className="panel p-5 text-sm text-ice-500">
          <p className="hud mb-2">Как пользоваться</p>
          <ul className="space-y-1.5">
            <li>Колесо мыши — масштаб, перетаскивание — перемещение.</li>
            <li>Иконки сверху — слои: лут, военка, медицина, транспорт, животные.</li>
            <li>Слева — поиск, линейка, сетка, спутник/топо.</li>
          </ul>
        </div>
        <p className="px-1 text-xs leading-relaxed text-ice-700">
          Карта: <a href="https://dayz.xam.nu" target="_blank" rel="noopener noreferrer" className="underline hover:text-ice-300">XAM DayZ Map</a> — встроена с указанием источника. Все права на карту принадлежат её авторам.
        </p>
      </aside>
    </div>
  );
}
