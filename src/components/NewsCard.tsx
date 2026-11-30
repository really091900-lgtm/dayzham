import Link from "next/link";
import type { NewsItem } from "@/lib/types";

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <Link href={`/news/${item.slug}/`} className="group flex flex-col rounded-sm border border-ink-700 bg-ink-800/60 p-6 transition-colors hover:border-moss-600">
      <div className="mb-3 flex items-center gap-3 text-xs uppercase tracking-widest">
        <span className="bg-moss-600/30 px-2 py-0.5 text-moss-400">{item.tag}</span>
        <time className="text-bone-500">{fmtDate(item.date)}</time>
      </div>
      <h3 className="font-display text-xl uppercase text-bone-100 group-hover:text-moss-400">{item.title}</h3>
      <p className="mt-2 text-sm text-bone-500">{item.excerpt}</p>
    </Link>
  );
}
