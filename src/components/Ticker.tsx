export function Ticker({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative z-10 -my-6 -rotate-[1.5deg] overflow-hidden border-y border-night-950 bg-flare-500 py-4 shadow-[0_20px_60px_-20px_rgba(255,90,31,.6)]">
      <div className="flex w-max animate-marquee">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 px-4 font-display text-sm font-bold uppercase tracking-[.1em] text-night-950 md:text-base">
            {t}
            <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden><path d="M5 0l5 10H0z" fill="currentColor" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
}
