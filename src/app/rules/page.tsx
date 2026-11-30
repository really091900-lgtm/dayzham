import type { Metadata } from "next";
import { getRules } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Правила" };

export default async function RulesPage() {
  const rules = await getRules();
  return (
    <>
      <PageHeader kicker="Устав выжившего" title="Правила">Заходя на сервер, вы соглашаетесь с правилами ниже. Незнание не освобождает от ответственности.</PageHeader>
      <section className="container grid gap-12 pt-16 lg:grid-cols-[260px_1fr]">
        <nav className="hidden lg:block" aria-label="Разделы правил">
          <ul className="sticky top-28 border-l border-night-700">
            {rules.map((r, i) => (
              <li key={r.section}>
                <a href={`#r${i + 1}`} className="-ml-px flex gap-3 border-l border-transparent py-2.5 pl-5 text-sm text-ice-500 transition-colors hover:border-flare-500 hover:text-ice-50">
                  <span className="hud">{String(i + 1).padStart(2, "0")}</span>{r.section}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-20">
          {rules.map((r, i) => (
            <div key={r.section} id={`r${i + 1}`} className="scroll-mt-28">
              <div className="mb-8 flex items-baseline gap-5 border-b border-night-700 pb-5">
                <span className="font-display text-5xl font-black text-flare-500">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="font-display text-2xl font-bold uppercase text-ice-50 md:text-3xl">{r.section}</h2>
              </div>
              <ol className="space-y-px">
                {r.items.map((it, j) => (
                  <li key={j} className="flex gap-6 bg-night-900/60 px-6 py-5 text-ice-300 transition-colors hover:bg-night-800">
                    <span className="font-mono text-sm text-flare-400">{i + 1}.{j + 1}</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
