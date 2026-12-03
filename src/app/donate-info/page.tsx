import type { Metadata } from "next";
import Link from "next/link";
import { getSite } from "@/lib/cms";
import { config } from "@/lib/config";
import { PageHeader, SectionTitle } from "@/components/ui/Section";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "О донате", description: "Услуги сервера DAYZHAM, онлайн-оплата, выдача, возвраты и поддержка." };

const services = [
  { icon: "shield", t: "Привилегии", d: "VIP, PREMIUM и LEGEND на 30 дней: приоритетный вход, бонусы у трейдеров, второй слот базы, личный транспорт и другие возможности." },
  { icon: "coins", t: "Игровая валюта", d: "Монеты для покупок у трейдеров на сервере. Чем больше пакет — тем больше бонус." },
  { icon: "box", t: "Наборы и косметика", d: "Набор строителя, личный транспорт, цвет ника. Помогают быстрее отстроиться и выделиться." },
];
const flow = [
  { t: "Оформление", d: "Вы выбираете услугу на странице «Донат», указываете игровой никнейм и e-mail и соглашаетесь с условиями." },
  { t: "Оплата", d: "Вас перенаправляет на защищённую страницу платёжного сервиса. Данные карты вводятся только там — мы их не видим и не храним." },
  { t: "Чек", d: "После оплаты на e-mail приходит электронный чек." },
  { t: "Выдача", d: "Услуга выдаётся автоматически на указанный никнейм — обычно в течение 5 минут, максимум за 24 часа. Если вы не в игре, она придёт при следующем входе." },
];
const facts = [
  { q: "Способы оплаты", a: "Банковские карты, СБП и другие способы, которые поддерживает платёжный сервис. Список показывается на странице оплаты." },
  { q: "Если услуга не пришла", a: "Подождите до 24 часов и перезайдите на сервер. Если не помогло — напишите в поддержку с номером чека, выдадим вручную или вернём деньги." },
  { q: "Возврат средств", a: "Если услуга не выдана по нашей вине — вернём деньги в течение 10 рабочих дней. Выданные услуги возврату не подлежат, кроме случаев, предусмотренных законом. Подробно — в соглашении." },
  { q: "Вайпы", a: "При вайпе обнуляются игровая валюта и предметы. Привилегии со сроком действуют до окончания оплаченного срока." },
  { q: "Блокировка аккаунта", a: "Донат не даёт иммунитета от правил. При блокировке за нарушения неиспользованные услуги не компенсируются." },
  { q: "Безопасность", a: "Сайт работает по HTTPS, оплата проходит на стороне платёжного сервиса. Мы храним только ник, e-mail и историю покупок." },
];

export default async function DonateInfoPage() {
  const site = await getSite();
  return (
    <>
      <PageHeader kicker="Информация" title="О донате">
        Что мы предлагаем, как проходит онлайн-оплата и как работает наш сервис поддержки.
      </PageHeader>

      <section className="container pt-16">
        <Reveal><SectionTitle kicker="Наши услуги" title="Что можно приобрести" /></Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.t} delay={i * 120} className="panel card-fx group p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flare-500/10 text-flare-500 ring-1 ring-inset ring-flare-500/30 transition-all duration-500 group-hover:rotate-[-8deg] group-hover:bg-flare-500 group-hover:text-white"><Icon name={s.icon} className="h-6 w-6" /></span>
              <h3 className="mt-8 font-display text-xl font-bold uppercase text-ice-50">{s.t}</h3>
              <p className="mt-3 text-ice-500">{s.d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6"><LinkButton href="/donate/">Перейти к донату <Icon name="arrow" className="h-4 w-4" /></LinkButton></Reveal>
      </section>

      <section className="container pt-24">
        <Reveal><SectionTitle kicker="Онлайн-продажа" title="Как проходит покупка" /></Reveal>
        <ol className="relative grid gap-4 md:grid-cols-4">
          {flow.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 120} className="panel p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-flare-500 font-display text-lg font-black text-white shadow-[0_0_30px_-5px_rgba(229,32,43,.8)]">{i + 1}</span>
              <h3 className="mt-5 font-display text-base font-bold uppercase text-ice-50">{s.t}</h3>
              <p className="mt-2 text-sm text-ice-500">{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container pt-24">
        <Reveal><SectionTitle kicker="Наш сервис" title="Важно знать" /></Reveal>
        <dl className="grid gap-4 md:grid-cols-2">
          {facts.map((f, i) => (
            <Reveal key={f.q} delay={(i % 2) * 120} className="panel p-7">
              <dt className="font-display text-base font-bold uppercase text-ice-50">{f.q}</dt>
              <dd className="mt-3 text-ice-300">{f.a}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="container pt-24">
        <Reveal>
          <div className="panel grid-bg relative overflow-hidden rounded-3xl p-8 md:p-12">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,rgba(229,32,43,.2),transparent_55%)]" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="hud text-flare-400">Поддержка</p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase text-ice-50 md:text-4xl">Остались вопросы?</h2>
                <p className="mt-3 max-w-xl text-ice-300">Отвечаем в Discord (тикеты) и по почте <span className="text-ice-50">{site.legal.email}</span>. Обычно — в течение нескольких часов.</p>
                <p className="mt-4 text-sm text-ice-500">
                  Исполнитель: {site.legal.operator}, {site.legal.status}, ИНН {site.legal.inn}. Условия — в <Link href="/terms/" className="text-flare-400 underline">пользовательском соглашении</Link>, обработка данных — в <Link href="/privacy/" className="text-flare-400 underline">политике конфиденциальности</Link>.
                </p>
              </div>
              <LinkButton href={config.discordUrl} external><Icon name="discord" className="h-4 w-4" /> Открыть тикет</LinkButton>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
