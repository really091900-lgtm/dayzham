import type { Metadata } from "next";
import { getRules } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Правила" };

export default async function RulesPage() {
  const rules = await getRules();
  return (
    <>
      <PageHeader kicker="Обязательно к прочтению" title="Правила">Заходя на сервер, вы соглашаетесь с правилами ниже.</PageHeader>
      <section className="container grid gap-10 py-16 lg:grid-cols-[220px_1fr]">
        <nav className="hidden lg:block">
          <ul className="sticky top-24 space-y-2 text-sm">
            {rules.map((r, i) => (
              <li key={r.section}><a href={`#r${i + 1}`} className="text-bone-500 hover:text-moss-400">{i + 1}. {r.section}</a></li>
            ))}
          </ul>
        </nav>
        <div className="space-y-12">
          {rules.map((r, i) => (
            <div key={r.section} id={`r${i + 1}`} className="scroll-mt-24">
              <h2 className="mb-5 font-display text-3xl uppercase"><span className="text-blood-500">{i + 1}.</span> {r.section}</h2>
              <ol className="space-y-3">
                {r.items.map((it, j) => (
                  <li key={j} className="flex gap-4 rounded-sm border border-ink-700 bg-ink-800/50 p-4 text-bone-300">
                    <span className="font-mono text-sm text-moss-400">{i + 1}.{j + 1}</span>{it}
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
