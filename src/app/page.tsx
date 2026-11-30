import { getNews, getServers, getSite } from "@/lib/cms";
import { config } from "@/lib/config";
import { Icon } from "@/components/Icon";
import { LinkButton } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";
import { NewsCard } from "@/components/NewsCard";

export default async function Home() {
  const [site, servers, news] = await Promise.all([getSite(), getServers(), getNews()]);
  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(127,148,70,.18),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(196,56,31,.16),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,#0a0b09)]" />
        <svg className="absolute bottom-0 left-0 w-full text-ink-900" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden>
          <path fill="currentColor" d="M0 260V170l40-20 30 15 25-40 30 20 20-55 25 35 30-10 40 45 50-30 35 25 30-60 25 15 30-35 40 50 45-20 30 30 35-45 30 25 40-15 30-50 25 30 45-25 30 40 40-10 35-55 30 35 35-20 40 40 30-30 45 20 30-45 25 30 40-15 35 40 30-25 45 15 30-35 35 30 40-20 35 25 45-40 30 30 35-10 30 30v95z" />
        </svg>
        <div className="container relative pt-24">
          <p className="mb-4 font-display text-sm uppercase tracking-[.4em] text-moss-400">DayZ · Standalone · RU/EU</p>
          <h1 className="font-display text-7xl uppercase leading-[.85] md:text-[9rem]">
            DAYZ<span className="text-blood-500">HAM</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl text-bone-300">{site.tagline}</p>
          <p className="mt-3 max-w-xl text-bone-500">{site.description}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <LinkButton href="/servers/">Начать играть <Icon name="arrow" className="h-4 w-4" /></LinkButton>
            <LinkButton href={config.discordUrl} external variant="outline"><Icon name="discord" className="h-4 w-4" /> Discord</LinkButton>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-ink-700 bg-ink-900">
        <div className="container grid grid-cols-2 divide-ink-700 md:grid-cols-4 md:divide-x">
          {site.stats.map((s) => (
            <div key={s.label} className="px-4 py-8 text-center">
              <p className="font-display text-3xl text-bone-100 md:text-4xl">{s.value}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-bone-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="container py-24">
        <SectionTitle kicker="Почему мы" title="Выживание без компромиссов" />
        <div className="grid gap-px overflow-hidden rounded-sm border border-ink-700 bg-ink-700 sm:grid-cols-2 lg:grid-cols-3">
          {site.features.map((f) => (
            <div key={f.title} className="bg-ink-900 p-7 transition-colors hover:bg-ink-800">
              <Icon name={f.icon} className="h-8 w-8 text-blood-500" />
              <h3 className="mt-4 font-display text-xl uppercase">{f.title}</h3>
              <p className="mt-2 text-sm text-bone-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVERS */}
      <section className="container py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle kicker="Мониторинг" title="Наши сервера" />
          <LinkButton href="/servers/" variant="ghost" className="mb-10">Все сервера <Icon name="arrow" className="h-4 w-4" /></LinkButton>
        </div>
        <ServerList servers={servers} />
      </section>

      {/* NEWS */}
      <section className="container py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle kicker="Последнее" title="Новости проекта" />
          <LinkButton href="/news/" variant="ghost" className="mb-10">Все новости <Icon name="arrow" className="h-4 w-4" /></LinkButton>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {news.slice(0, 3).map((n) => <NewsCard key={n.slug} item={n} />)}
        </div>
      </section>

      {/* CTA */}
      <section className="container">
        <div className="relative overflow-hidden rounded-sm border border-blood-600/50 bg-gradient-to-r from-blood-600/25 via-ink-800 to-ink-800 p-10 md:p-14">
          <h2 className="font-display text-4xl uppercase md:text-5xl">Поддержи проект</h2>
          <p className="mt-3 max-w-lg text-bone-300">Привилегии, игровая валюта и наборы. Все средства идут на железо и развитие серверов.</p>
          <LinkButton href="/store/" className="mt-8">Перейти в магазин</LinkButton>
        </div>
      </section>
    </>
  );
}
