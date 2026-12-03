import { contours } from "@/lib/scene";

export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="hud mb-4 flex items-center gap-3 text-flare-400">
      <span className="h-px w-8 bg-flare-500" />
      {children}
    </p>
  );
}

export function SectionTitle({ kicker, title, children, aside }: { kicker?: string; title: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        {kicker && <Kicker>{kicker}</Kicker>}
        <h2 className="text-balance font-display text-3xl font-bold uppercase leading-[1.05] text-ice-50 md:text-5xl">{title}</h2>
        {children && <p className="mt-5 max-w-xl text-ice-500">{children}</p>}
      </div>
      {aside}
    </div>
  );
}

const lines = contours(1100, 120, 14, 38, 3);

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="grid-bg relative overflow-hidden border-b border-night-700 pb-16 pt-36 md:pb-24 md:pt-44">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1400 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={i === 5 ? "#e5202b" : "#b4c3d0"} strokeOpacity={i === 5 ? 0.5 : 0.09} strokeWidth="1" />
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-night-950 to-transparent" />
      <div className="container relative">
        <Kicker>{kicker}</Kicker>
        <h1 className={`animate-rise text-balance font-display font-black uppercase leading-[.95] text-ice-50 hyphens-auto [overflow-wrap:anywhere] ${title.length > 12 ? "text-[clamp(2rem,6vw,4.5rem)]" : "text-5xl md:text-8xl"}`}>{title}</h1>
        {children && <p className="mt-6 max-w-xl text-lg text-ice-300">{children}</p>}
      </div>
    </section>
  );
}
