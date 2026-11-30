import Link from "next/link";
import clsx from "clsx";
import { Icon } from "./Icon";
import type { NewsItem } from "@/lib/types";

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

export function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  return (
    <Link href={`/news/${item.slug}/`} className={clsx("panel group relative flex flex-col justify-between overflow-hidden p-7 transition-colors hover:border-flare-500/60", featured && "md:row-span-2 md:p-10")}>
      {featured && <div className="absolute inset-0 -z-0 bg-[radial-gradient(ellipse_at_100%_0%,rgba(255,90,31,.18),transparent_60%)]" />}
      <div className="relative">
        <div className="hud flex items-center gap-4">
          <span className="text-flare-400">{item.tag}</span>
          <time>{fmtDate(item.date)}</time>
        </div>
        <h3 className={clsx("mt-5 text-balance font-display font-bold uppercase leading-tight text-ice-50 transition-colors group-hover:text-flare-400", featured ? "text-3xl md:text-4xl" : "text-lg")}>{item.title}</h3>
        <p className={clsx("mt-4 text-ice-500", featured ? "text-lg" : "text-sm")}>{item.excerpt}</p>
      </div>
      <span className="hud relative mt-8 flex items-center gap-2 text-ice-300 group-hover:text-flare-400">
        Читать <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
