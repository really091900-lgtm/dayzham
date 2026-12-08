import Link from "next/link";
import clsx from "clsx";
import { getNews, getServers, getSite } from "@/lib/cms";
import { config } from "@/lib/config";
import { Icon } from "@/components/Icon";
import { Hero } from "@/components/Hero";
import { Ticker } from "@/components/Ticker";
import { Reveal, CountUp } from "@/components/Reveal";
import { LinkButton } from "@/components/ui/Button";
import { Kicker, SectionTitle } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";
import { NewsCard } from "@/components/NewsCard";
import { DiscordCard } from "@/components/DiscordCard";

const joinSteps = [
  { t: "Скачай лаунчер", d: "Лаунчер DAYZHAM — по кнопке ниже или в нашем Discord." },
  { t: "Запусти", d: "Лаунчер сам скачает и обновит нужные моды." },
  { t: "Играй", d: "Жми «Играть» или подключись по IP со страницы сервера." },
];

const tools = [
  { href: "/autopark/", k: "Транспорт", t: "Автопарк", d: "13 тюнингованных машин: внедорожники для рейдов и спорткары для погонь.", icon: "zap" },
  { href: "/map/", k: "Разведка", t: "Интерактивная карта", d: "Настоящая карта Черноруси: спутник и топо, лут по зданиям, военка, транспорт. Плюс точки нашего сервера.", icon: "pin" },
  { href: "/aim/", k: "Полигон", t: "Aim-тренировка", d: "Флик, трекинг и тест реакции. Разомни руку и побей свой рекорд.", icon: "crosshair" },
];

export default async function Home() {
  const [site, servers, news] = await Promise.all([getSite(), getServers(), getNews()]);
  return (
    <>
      <Hero site={site} servers={servers} />
      <Ticker items={site.ticker} />

      {/* О ПРОЕКТЕ */}
      <section id="about" className="container scroll-mt-20 pt-36">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <Reveal>
            <Kicker>О проекте</Kicker>
            <h2 className="text-balance font-display text-4xl font-black uppercase leading-[1] text-ice-50 md:text-6xl">
              Здесь выживают <span className="glow text-flare-500">не все</span>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="text-lg text-ice-300 md:text-xl">
              Мы делаем DayZ таким, каким он должен быть: напряжённым, честным и непредсказуемым. Никакого pay-to-win, никаких читеров — только ты, лес и чужие шаги за спиной.
            </p>
          </Reveal>
        </div>
        <dl className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-4">
          {site.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 100} className="panel card-fx p-6 md:p-8">
              <dt className="hud">{s.label}</dt>
              <dd className="mt-3 font-display text-3xl font-bold text-ice-50 md:text-4xl"><CountUp value={s.value} /></dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ОСОБЕННОСТИ */}
      <section className="container pt-28">
        <Reveal><SectionTitle kicker="Особенности" title="Выживание без компромиссов" /></Reveal>
        <div className="grid gap-4 md:grid-cols-12">
          {site.features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 120} className={clsx(i < 2 ? "md:col-span-6" : "md:col-span-6 lg:col-span-3")}>
              <div className={clsx("panel card-fx group h-full overflow-hidden p-8", i < 2 && "md:min-h-[280px]")}>
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-flare-500/0 blur-3xl transition-colors duration-500 group-hover:bg-flare-500/25" />
                <div className="relative flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flare-500/10 text-flare-500 ring-1 ring-inset ring-flare-500/30 transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-flare-500 group-hover:text-white">
                      <Icon name={f.icon} className="h-6 w-6" />
                    </span>
                    <span className="hud">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className={clsx("mt-auto pt-6 font-display font-bold uppercase text-ice-50 md:pt-10", i < 2 ? "text-2xl md:text-3xl" : "text-xl")}>{f.title}</h3>
                  <p className="mt-3 max-w-md text-ice-500">{f.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* СЕРВЕР */}
      <section className="container pt-28">
        <Reveal><SectionTitle kicker="Мониторинг" title="Наш сервер"
          aside={<LinkButton href="/servers/" variant="ghost" className="px-0">Подробнее <Icon name="arrow" className="h-4 w-4" /></LinkButton>} /></Reveal>
        <Reveal delay={100}><ServerList servers={servers} /></Reveal>
        <Reveal delay={150} className="mt-4"><DiscordCard /></Reveal>
      </section>

      {/* ИНСТРУМЕНТЫ */}
      <section className="container pt-28">
        <Reveal><SectionTitle kicker="Арсенал выжившего" title="Подготовься к вылазке" /></Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {tools.map((c, i) => (
            <Reveal key={c.href} delay={i * 150}>
              <Link href={c.href} className="panel card-fx group relative block h-full overflow-hidden p-8 md:p-10">
                <div className="pointer-events-none absolute -bottom-16 -right-16 text-night-700 transition-all duration-700 group-hover:rotate-12 group-hover:scale-110 group-hover:text-flare-500/25">
                  <Icon name={c.icon} className="h-64 w-64" />
                </div>
                <p className="hud relative text-flare-400">{c.k}</p>
                <h3 className="relative mt-4 font-display text-2xl font-bold uppercase text-ice-50 md:text-3xl">{c.t}</h3>
                <p className="relative mt-3 max-w-sm text-ice-500">{c.d}</p>
                <span className="hud relative mt-10 flex items-center gap-2 text-ice-300 group-hover:text-flare-400">
                  Открыть <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* НОВОСТИ */}
      {news.length > 0 && (
        <section className="container pt-28">
          <Reveal><SectionTitle kicker="Сводки" title="Новости с фронта"
            aside={<LinkButton href="/news/" variant="ghost" className="px-0">Все новости <Icon name="arrow" className="h-4 w-4" /></LinkButton>} /></Reveal>
          <div className={clsx("grid gap-4", news.length > 1 && "md:grid-cols-2", news.length > 2 && "md:grid-rows-2")}>
            {news.slice(0, 3).map((n, i) => (
              <Reveal key={n.slug} delay={i * 120} className={clsx(i === 0 && news.length > 2 && "md:row-span-2")}>
                <NewsCard item={n} featured={i === 0} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* КАК НАЧАТЬ */}
      <section className="container pt-28">
        <Reveal>
          <div className="panel grid-bg relative overflow-hidden rounded-3xl p-8 md:p-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(229,32,43,.25),transparent_55%)]" />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
              <div>
                <Kicker>Три шага</Kicker>
                <h2 className="font-display text-4xl font-black uppercase leading-none text-ice-50 md:text-6xl">Твоя первая ночь</h2>
                <p className="mt-5 max-w-md text-ice-300">Возьми фонарик и не доверяй никому. Остальное узнаешь на месте.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <LinkButton href={config.launcherUrl} external>{config.hasLauncher ? "Скачать лаунчер" : "Лаунчер в Discord"}</LinkButton>
                  <LinkButton href={config.discordUrl} external variant="outline"><Icon name="discord" className="h-4 w-4" /> Discord</LinkButton>
                </div>
              </div>
              <ol className="grid gap-3 sm:grid-cols-3">
                {joinSteps.map((s, i) => (
                  <Reveal as="li" key={s.t} delay={200 + i * 150} className="card-fx rounded-2xl bg-night-900/90 p-6 ring-1 ring-inset ring-night-600">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-flare-500 font-display text-xl font-black text-white shadow-[0_0_30px_-5px_rgba(229,32,43,.8)]">{i + 1}</span>
                    <h3 className="mt-6 font-display text-base font-bold uppercase text-ice-50">{s.t}</h3>
                    <p className="mt-2 text-sm text-ice-500">{s.d}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
