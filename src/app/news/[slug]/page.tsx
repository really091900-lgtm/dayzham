import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, getNewsItem } from "@/lib/cms";
import { fmtDate } from "@/components/NewsCard";
import { Icon } from "@/components/Icon";
import { Gallery } from "@/components/Gallery";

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
    <article className="grid-bg border-b border-night-700 pb-20 pt-36">
      <div className="container max-w-3xl">
        <Link href="/news/" className="hud inline-flex items-center gap-2 hover:text-flare-400">
          <Icon name="arrow" className="h-4 w-4 rotate-180" /> Все новости
        </Link>
        <div className="hud mt-10 flex items-center gap-4">
          <span className="text-flare-400">{item.tag}</span>
          <time>{fmtDate(item.date)}</time>
        </div>
        <h1 className="mt-5 text-balance font-display text-4xl font-black uppercase leading-[1.05] text-ice-50 md:text-6xl">{item.title}</h1>
        <p className="mt-6 border-l-2 border-flare-500 pl-5 text-xl text-ice-300">{item.excerpt}</p>
        {item.images && item.images.length > 0 && <div className="mt-10"><Gallery images={item.images} title={item.title} /></div>}
        <div className="mt-10 space-y-5 text-lg leading-relaxed text-ice-300">
          {item.body.split("\n\n").map((p, i) => (
            <p key={i} className="whitespace-pre-line">{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
