export function SectionTitle({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-2xl">
      {kicker && <p className="mb-2 font-display text-sm uppercase tracking-[.3em] text-moss-400">{kicker}</p>}
      <h2 className="font-display text-4xl uppercase leading-none text-bone-100 md:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-bone-500">{children}</p>}
    </div>
  );
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="relative border-b border-ink-700 bg-ink-900/60 pb-12 pt-32">
      <div className="container">
        <p className="mb-2 font-display text-sm uppercase tracking-[.3em] text-moss-400">{kicker}</p>
        <h1 className="font-display text-5xl uppercase text-bone-100 md:text-6xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-bone-500">{children}</p>}
      </div>
    </section>
  );
}
