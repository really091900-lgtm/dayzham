import type { Metadata } from "next";
import { getFaq } from "@/lib/cms";
import { config } from "@/lib/config";
import { PageHeader } from "@/components/ui/Section";
import { Faq } from "@/components/Faq";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  const faq = await getFaq();
  return (
    <>
      <PageHeader kicker="Помощь" title="Вопросы" />
      <section className="container grid gap-16 pt-16 lg:grid-cols-[1fr_320px]">
        <Faq items={faq} />
        <aside className="panel brackets h-fit p-8 lg:sticky lg:top-28">
          <p className="font-display text-xl font-bold uppercase text-ice-50">Не нашли ответ?</p>
          <p className="mt-3 text-sm text-ice-500">Напишите в Discord — администрация отвечает круглосуточно.</p>
          <LinkButton href={config.discordUrl} external className="mt-6 w-full"><Icon name="discord" className="h-4 w-4" /> Открыть Discord</LinkButton>
        </aside>
      </section>
    </>
  );
}
