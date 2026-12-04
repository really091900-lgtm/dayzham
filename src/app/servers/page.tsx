import type { Metadata } from "next";
import { getServers } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Сервер" };

const steps = [
  "Скачайте лаунчер DAYZHAM — кнопка на карточке сервера или ссылка в Discord.",
  "Запустите лаунчер: он сам скачает и обновит нужные моды.",
  "Нажмите «Играть» — или скопируйте IP и подключитесь вручную.",
  "Заходите в наш Discord — там анонсы, ивенты и поддержка.",
];

export default async function ServersPage() {
  const servers = await getServers();
  return (
    <>
      <PageHeader kicker="Мониторинг" title="Сервер">Онлайн обновляется каждую минуту. Чернорусь, PvP, рейды и ивенты каждую неделю.</PageHeader>
      <section className="container pt-16">
        <Reveal><ServerList servers={servers} /></Reveal>
        <h2 className="mb-8 mt-24 font-display text-3xl font-black uppercase text-ice-50 md:text-4xl">Как подключиться</h2>
        <ol className="grid gap-3 md:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={i} delay={i * 120} className="panel card-fx p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-flare-500 font-display text-xl font-black text-white">{i + 1}</span>
              <p className="mt-6 text-ice-300">{s}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
