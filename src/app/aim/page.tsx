import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Section";
import { AimTrainer } from "@/components/AimTrainer";

export const metadata: Metadata = { title: "Aim-тренировка" };

export default function AimPage() {
  return (
    <>
      <PageHeader kicker="Полигон" title="Тренировка">
        Разомни руку перед вылазкой. Три режима: скорость, плавность ведения и реакция.
      </PageHeader>
      <section className="container pt-10">
        <AimTrainer />
      </section>
    </>
  );
}
