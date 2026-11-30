import type { Metadata } from "next";
import { getServers } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { ServerList } from "@/components/ServerList";

export const metadata: Metadata = { title: "Сервера" };

const steps = [
  "Установите DayZ в Steam и запустите DayZ Launcher.",
  "Скопируйте IP нужного сервера кнопкой ниже.",
  "В лаунчере: Серверы → Direct Connect → вставьте IP.",
  "Лаунчер скачает моды автоматически — нажмите «Играть».",
];

export default async function ServersPage() {
  const servers = await getServers();
  return (
    <>
      <PageHeader kicker="Мониторинг" title="Сервера">Онлайн обновляется каждую минуту.</PageHeader>
      <section className="container py-16">
        <ServerList servers={servers} />
        <h2 className="mb-6 mt-20 font-display text-3xl uppercase">Как подключиться</h2>
        <ol className="grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={i} className="rounded-sm border border-ink-700 bg-ink-800/60 p-5">
              <span className="font-display text-4xl text-blood-500">0{i + 1}</span>
              <p className="mt-2 text-sm text-bone-300">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
