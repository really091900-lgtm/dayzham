import type { Metadata } from "next";
import { getLegal } from "@/lib/cms";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Пользовательское соглашение" };

export default async function TermsPage() {
  return <LegalPage doc={await getLegal("terms")} kicker="Документы" />;
}
