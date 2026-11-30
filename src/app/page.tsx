import { getNews, getServers, getSite } from "@/lib/cms";
import { config } from "@/lib/config";
import { Icon } from "@/components/Icon";
import { Hero } from "@/components/Hero";
import { Ticker } from "@/components/Ticker";
import { LinkButton } from "@/components/ui/Button";
import { Kicker, SectionTitle } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";
import { NewsCard } from "@/components/NewsCard";
import clsx from "clsx";
import Link from "next/link";

const steps = [
  { t: "Установи DayZ", d: "Купи и установи DayZ в Steam, запусти DayZ Launcher." },
  { t: "Выбери сервер", d: "Скопируй IP нужного сервера в разделе «Сервера»." },
  { t: "Подключись", d: "Direct Connect → вставь IP. Моды скачаются сами." },
];

export default async function Home() {
  const [site, servers, news] = await Promise.all([getSite(), getServers(), getNews()]);
  return (
    <>
      <Hero site={site} />
      <Ticker items={site.ticker} />

      {/* О ПРОЕКТЕ */}
      <section id="about" className="container scroll-mt-20 pt-36">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <div>
            <Kicker>О проекте</Kicker>
            <h2 className="text-balance font-display text-4xl font-black uppercase leading-[1] text-ice-50 md:text-6xl">
              Здесь выживают <span className="text-flare-500">не все</span>
            </h2>
          </div>
          <p className="text-lg text-ice-300 md:text-xl">
            Мы делаем DayZ таким, каким он должен быть: напряжённым, честным и непредсказуемым. Никакого pay-to-win, никаких читеров — только ты, лес и чужие шаги за спиной.
          </p>
        </div>
        <dl className="mt-16 grid grid-cols-2 border-y border-night-700 md:grid-cols-4">
          {site.stats.map((s, i) => (
            <div key={s.label} className={clsx("py-8 md:px-8", i > 0 && "md:border-l md:border-night-700", i % 2 === 1 && "border-l border-night-700 pl-6 md:pl-8")}>
              <dt className="hud">{s.label}</dt>
              <dd className="mt-3 font-display text-3xl font-bold text-ice-50 md:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ОСОБЕННОСТИ */}
      <section className="container pt-28">
        <SectionTitle kicker="Особенности" title="Выживание без компромиссов" />
        <div className="grid gap-4 md:grid-cols-12">
          {site.features.map((f, i) => (
            <div key={f.title} className={clsx("panel group overflow-hidden p-8 transition-colors hover:border-flare-500/50", i < 2 ? "md:col-span-6 md:min-h-[280px]" : "md:col-span-6 lg:col-span-3")}>
              <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-flare-500/0 blur-3xl transition-colors duration-500 group-hover:bg-flare-500/20" />
              <div className="relative flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center bg-flare-500/10 text-flare-500 ring-1 ring-inset ring-flare-500/30">
                    <Icon name={f.icon} className="h-6 w-6" />
                  </span>
                  <span className="hud">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className={clsx("mt-auto pt-6 md:pt-10 font-display font-bold uppercase text-ice-50", i < 2 ? "text-2xl md:text-3xl" : "text-xl")}>{f.title}</h3>
                <p className="mt-3 max-w-md text-ice-500">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* СЕРВЕРА */}
      <section className="container pt-28">
        <SectionTitle kicker="Мониторинг" title="Выбери свою карту"
          aside={<LinkButton href="/servers/" variant="ghost" className="px-0">Все сервера <Icon name="arrow" className="h-4 w-4" /></LinkButton>} />
        <ServerList servers={servers} />
      </section>


      {/* ИНСТРУМЕНТЫ */}
      <section className="container pt-28">
        <SectionTitle kicker="Арсенал выжившего" title="Подготовься к вылазке" />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { href: "/map/", k: "Разведка", t: "Интерактивная карта", d: "Города, аэродромы, военные базы и наши торговые зоны. Линейка расстояний и свои метки.", icon: "pin" },
            { href: "/aim/", k: "Полигон", t: "Aim-тренировка", d: "Флик, трекинг и тест реакции. Разомни руку и побей свой рекорд.", icon: "crosshair" },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="panel brackets group relative overflow-hidden p-8 transition-colors hover:border-flare-500/60 md:p-10">
              <div className="pointer-events-none absolute -bottom-16 -right-16 text-night-700 transition-colors group-hover:text-flare-500/20">
                <Icon name={c.icon} className="h-64 w-64" />
              </div>
              <p className="hud relative text-flare-400">{c.k}</p>
              <h3 className="relative mt-4 font-display text-2xl font-bold uppercase text-ice-50 md:text-3xl">{c.t}</h3>
              <p className="relative mt-3 max-w-sm text-ice-500">{c.d}</p>
              <span className="hud relative mt-10 flex items-center gap-2 text-ice-300 group-hover:text-flare-400">
                Открыть <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* НОВОСТИ */}
      {news.length > 0 && (
        <section className="container pt-28">
          <SectionTitle kicker="Сводки" title="Новости с фронта"
            aside={<LinkButton href="/news/" variant="ghost" className="px-0">Все новости <Icon name="arrow" className="h-4 w-4" /></LinkButton>} />
          <div className="grid gap-4 md:grid-cols-2 md:grid-rows-2">
            {news.slice(0, 3).map((n, i) => <NewsCard key={n.slug} item={n} featured={i === 0} />)}
          </div>
        </section>
      )}

      {/* КАК НАЧАТЬ */}
      <section className="container pt-28">
        <div className="panel brackets grid-bg relative overflow-hidden p-8 md:p-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(255,90,31,.22),transparent_55%)]" />
          <div className="relative grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <Kicker>Три шага</Kicker>
              <h2 className="font-display text-4xl font-black uppercase leading-none text-ice-50 md:text-6xl">Твоя первая ночь</h2>
              <p className="mt-5 max-w-md text-ice-300">Возьми фонарик и не доверяй никому. Остальное узнаешь на месте.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton href="/servers/">К серверам</LinkButton>
                <LinkButton href={config.discordUrl} external variant="outline"><Icon name="discord" className="h-4 w-4" /> Discord</LinkButton>
              </div>
            </div>
            <ol className="grid gap-px bg-night-700 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.t} className="bg-night-900 p-6">
                  <span className="font-display text-5xl font-black text-flare-500">{i + 1}</span>
                  <h3 className="mt-6 font-display text-base font-bold uppercase text-ice-50">{s.t}</h3>
                  <p className="mt-2 text-sm text-ice-500">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
