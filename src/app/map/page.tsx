import type { Metadata } from "next";
import { getMapLocations } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { ChernarusMap } from "@/components/ChernarusMap";

export const metadata: Metadata = { title: "Карта Черноруси" };

export default async function MapPage() {
  const locations = await getMapLocations();
  return (
    <>
      <PageHeader kicker="Разведка" title="Карта">
        Города, аэродромы, военные базы и торговые зоны сервера. Колесо — масштаб, перетаскивание — перемещение, линейка — расстояние.
      </PageHeader>
      <section className="container pt-10">
        <ChernarusMap locations={locations} />
      </section>
    </>
  );
}
