import type { Metadata } from "next";
import clsx from "clsx";
import { getAutopark } from "@/lib/cms";
import { config } from "@/lib/config";
import { PageHeader } from "@/components/ui/Section";
import { Reveal, CountUp } from "@/components/Reveal";
import { Gallery } from "@/components/Gallery";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Автопарк", description: "Машины сервера DAYZHAM: внедорожники, седаны и спорткары." };

export default async function AutoparkPage() {
  const park = await getAutopark();
  const total = park.categories.reduce((n, c) => n + c.count, 0);
  return (
    <>
      <PageHeader kicker="Транспорт" title="Автопарк">{park.intro}</PageHeader>

      <section className="container pt-14">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Reveal className="panel card-fx p-6"><p className="hud">Всего машин</p><p className="mt-3 font-display text-4xl font-black text-flare-500"><CountUp value={String(total)} /></p></Reveal>
          {park.categories.map((c, i) => (
            <Reveal key={c.id} delay={(i + 1) * 100} className="panel card-fx p-6">
              <p className="hud">{c.title}</p><p className="mt-3 font-display text-4xl font-black text-ice-50"><CountUp value={String(c.count)} /></p>
            </Reveal>
          ))}
          <Reveal delay={300} className="panel card-fx p-6"><p className="hud">Стиль</p><p className="mt-3 font-display text-2xl font-black text-ice-50">Чёрный тюнинг</p></Reveal>
        </div>
      </section>

      {park.categories.map((c, i) => (
        <section key={c.id} className="container pt-20">
          <div className={clsx("grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
            <Reveal><Gallery images={[c.image]} title={c.title} /></Reveal>
            <Reveal delay={150}>
              <p className="hud flex items-center gap-3 text-flare-400"><span className="h-px w-8 bg-flare-500" />{c.count} машин</p>
              <h2 className="mt-3 font-display text-4xl font-black uppercase leading-none text-ice-50 md:text-5xl">{c.title}</h2>
              <p className="mt-5 text-lg text-ice-300">{c.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {c.tags.map((t) => <li key={t} className="rounded-full bg-night-900 px-4 py-2 text-sm text-ice-100 ring-1 ring-inset ring-night-600">{t}</li>)}
              </ul>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="container pt-20">
        <Reveal className="panel grid-bg relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl p-8 md:flex-row md:items-center md:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(229,32,43,.22),transparent_55%)]" />
          <div className="relative">
            <h2 className="font-display text-3xl font-black uppercase text-ice-50 md:text-4xl">Хочешь такую?</h2>
            <p className="mt-3 max-w-lg text-ice-300">{park.note}</p>
          </div>
          <LinkButton href={config.discordUrl} external className="relative"><Icon name="discord" className="h-4 w-4" /> Перейти в Discord</LinkButton>
        </Reveal>
      </section>
    </>
  );
}
