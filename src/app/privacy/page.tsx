import type { Metadata } from "next";
import { getLegal } from "@/lib/cms";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Политика конфиденциальности" };

export default async function PrivacyPage() {
  return <LegalPage doc={await getLegal("privacy")} kicker="Документы" />;
}
