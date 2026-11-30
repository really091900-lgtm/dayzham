import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, getNewsItem } from "@/lib/cms";
import { fmtDate } from "@/components/NewsCard";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getNewsItem((await params).slug);
  return item ? { title: item.title, description: item.excerpt } : {};
}

export default async function NewsItemPage({ params }: Props) {
  const item = await getNewsItem((await params).slug);
  if (!item) notFound();
  return (
    <article className="container max-w-3xl pb-16 pt-32">
      <Link href="/news/" className="text-sm text-bone-500 hover:text-moss-400">← Все новости</Link>
      <div className="mb-4 mt-8 flex items-center gap-3 text-xs uppercase tracking-widest">
        <span className="bg-moss-600/30 px-2 py-0.5 text-moss-400">{item.tag}</span>
        <time className="text-bone-500">{fmtDate(item.date)}</time>
      </div>
      <h1 className="font-display text-5xl uppercase leading-none">{item.title}</h1>
      <div className="mt-8 space-y-4 text-lg leading-relaxed text-bone-300">
        {item.body.split("\n\n").map((p, i) => (
          <p key={i} className="whitespace-pre-line">{p}</p>
        ))}
      </div>
    </article>
  );
}
