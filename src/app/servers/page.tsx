import type { Metadata } from "next";
import { getServers } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";

export const metadata: Metadata = { title: "Сервера" };

const steps = [
  "Установите DayZ в Steam и запустите DayZ Launcher.",
  "Скопируйте IP нужного сервера кнопкой на карточке.",
  "В лаунчере: Серверы → Direct Connect → вставьте IP.",
  "Лаунчер скачает моды автоматически — жмите «Играть».",
];

export default async function ServersPage() {
  const servers = await getServers();
  return (
    <>
      <PageHeader kicker="Мониторинг" title="Сервера">Онлайн обновляется каждую минуту. Выберите карту и стиль игры.</PageHeader>
      <section className="container pt-16">
        <ServerList servers={servers} />
        <h2 className="mb-8 mt-24 font-display text-3xl font-black uppercase text-ice-50 md:text-4xl">Как подключиться</h2>
        <ol className="grid gap-px bg-night-700 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={i} className="bg-night-950 p-7">
              <span className="font-display text-5xl font-black text-flare-500">{i + 1}</span>
              <p className="mt-6 text-ice-300">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
