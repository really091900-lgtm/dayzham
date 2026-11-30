import type { Metadata } from "next";
import { getStore } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { Store } from "@/components/Store";

export const metadata: Metadata = { title: "Магазин" };

export default async function StorePage() {
  const packages = await getStore();
  return (
    <>
      <PageHeader kicker="Поддержка проекта" title="Магазин">
        Покупки начисляются автоматически на ваш Steam ID в течение 5 минут после оплаты.
      </PageHeader>
      <section className="container py-16">
        <Store packages={packages} />
      </section>
    </>
  );
}
