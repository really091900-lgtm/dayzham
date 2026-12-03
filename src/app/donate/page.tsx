import type { Metadata } from "next";
import Link from "next/link";
import { getDonate } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { Donate } from "@/components/Donate";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Донат", description: "Привилегии, игровая валюта и наборы сервера DAYZHAM." };

const steps = [
  { t: "Выбери услугу", d: "Привилегию, валюту или набор.", icon: "box" },
  { t: "Укажи ник и e-mail", d: "Ник — для выдачи, e-mail — для чека.", icon: "user" },
  { t: "Оплати", d: "На защищённой странице платёжного сервиса.", icon: "shield" },
  { t: "Получи в игре", d: "Автоматически, обычно за 5 минут.", icon: "zap" },
];

export default async function DonatePage() {
  const packages = await getDonate();
  return (
    <>
      <PageHeader kicker="Поддержка проекта" title="Донат">
        Привилегии, игровая валюта и наборы. Все средства идут на железо, защиту от читеров и развитие сервера.
      </PageHeader>
      <section className="container pt-14">
        <Donate packages={packages} />
      </section>

      <section className="container pt-24">
        <h2 className="mb-8 font-display text-3xl font-black uppercase text-ice-50 md:text-4xl">Как это работает</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 120} className="panel card-fx p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flare-500/10 text-flare-500 ring-1 ring-inset ring-flare-500/30"><Icon name={s.icon} className="h-6 w-6" /></span>
                <span className="font-display text-3xl font-black text-night-600">{i + 1}</span>
              </div>
              <h3 className="mt-6 font-display text-base font-bold uppercase text-ice-50">{s.t}</h3>
              <p className="mt-2 text-sm text-ice-500">{s.d}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="panel mt-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
          <p className="text-ice-300">Подробно об услугах, сроках выдачи, возвратах и поддержке — на странице «О донате».</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/donate-info/" className="hud flex items-center gap-2 text-flare-400 hover:text-flare-300">О донате <Icon name="arrow" className="h-4 w-4" /></Link>
            <Link href="/terms/" className="hud text-ice-300 hover:text-ice-50">Соглашение</Link>
            <Link href="/privacy/" className="hud text-ice-300 hover:text-ice-50">Конфиденциальность</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
