import Link from "next/link";
import { PageHeader } from "./ui/Section";
import type { LegalDoc } from "@/lib/types";

export function LegalPage({ doc, kicker }: { doc: LegalDoc & { updated: string }; kicker: string }) {
  return (
    <>
      <PageHeader kicker={kicker} title={doc.title}>Редакция от {doc.updated}</PageHeader>
      <section className="container grid gap-12 pt-14 lg:grid-cols-[260px_1fr]">
        <nav className="hidden lg:block" aria-label="Разделы документа">
          <ul className="sticky top-28 space-y-1 border-l border-night-700">
            {doc.sections.map((s, i) => (
              <li key={s.h}><a href={`#s${i + 1}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-ice-500 transition-colors hover:border-flare-500 hover:text-ice-50">{s.h}</a></li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl">
          <p className="text-lg leading-relaxed text-ice-300">{doc.intro}</p>
          {doc.sections.map((s, i) => (
            <section key={s.h} id={`s${i + 1}`} className="scroll-mt-28 border-t border-night-700 pt-8 mt-10">
              <h2 className="font-display text-xl font-bold uppercase text-ice-50">{s.h}</h2>
              <div className="mt-4 space-y-3 leading-relaxed text-ice-300">
                {s.p.map((t, j) => <p key={j}>{t}</p>)}
              </div>
            </section>
          ))}
          <div className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-night-700 pt-6">
            <Link href="/privacy/" className="hud hover:text-ice-50">Политика конфиденциальности</Link>
            <Link href="/terms/" className="hud hover:text-ice-50">Пользовательское соглашение</Link>
            <Link href="/donate-info/" className="hud hover:text-ice-50">О донате</Link>
          </div>
        </article>
      </section>
    </>
  );
}
