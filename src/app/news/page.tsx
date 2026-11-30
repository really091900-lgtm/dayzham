import type { Metadata } from "next";
import { getNews } from "@/lib/cms";
import { PageHeader } from "@/components/ui/Section";
import { NewsCard } from "@/components/NewsCard";

export const metadata: Metadata = { title: "Новости" };

export default async function NewsPage() {
  const news = await getNews();
  return (
    <>
      <PageHeader kicker="Блог" title="Новости" />
      <section className="container grid gap-5 py-16 md:grid-cols-2 lg:grid-cols-3">
        {news.map((n) => <NewsCard key={n.slug} item={n} />)}
      </section>
    </>
  );
}
