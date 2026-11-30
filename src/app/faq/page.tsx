import type { Metadata } from "next";
import { getFaq } from "@/lib/cms";
import { config } from "@/lib/config";
import { PageHeader } from "@/components/ui/Section";
import { Faq } from "@/components/Faq";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  const faq = await getFaq();
  return (
    <>
      <PageHeader kicker="Помощь" title="Частые вопросы" />
      <section className="container max-w-3xl py-16">
        <Faq items={faq} />
        <div className="mt-12 text-center">
          <p className="mb-4 text-bone-500">Не нашли ответ?</p>
          <LinkButton href={config.discordUrl} external variant="outline">Спросить в Discord</LinkButton>
        </div>
      </section>
    </>
  );
}
