import type { Metadata } from "next";
import { getServerPoints } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { XamMap } from "@/components/XamMap";

export const metadata: Metadata = { title: "Карта Черноруси" };

export default async function MapPage() {
  const points = await getServerPoints();
  return (
    <>
      <PageHeader kicker="Разведка" title="Карта">
        Полная интерактивная карта Черноруси: спутник и топо, лут по зданиям, военные базы, транспорт — и точки нашего сервера.
      </PageHeader>
      <section className="container pt-10">
        <XamMap points={points} />
      </section>
    </>
  );
}
