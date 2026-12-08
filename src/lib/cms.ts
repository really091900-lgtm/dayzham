/**
 * Слой Headless CMS.
 * Вызывается только на этапе сборки (static export), поэтому токен CMS не попадает в браузер.
 *
 * Если задан NEXT_PUBLIC_CMS_URL — данные берутся из CMS по REST:
 *   GET {CMS_URL}/api/{collection}   (Strapi v5 / Directus / свой API)
 * Ответ может быть массивом или { data: [...] } (формат Strapi).
 * Иначе — локальные JSON из /content (удобно для старта и разработки).
 *
 * После публикации в CMS настройте вебхук CMS → Cloudflare Pages Deploy Hook,
 * чтобы сайт пересобирался автоматически.
 */
import siteLocal from "../../content/site.json";
import serversLocal from "../../content/servers.json";
import newsLocal from "../../content/news.json";
import faqLocal from "../../content/faq.json";
import pointsLocal from "../../content/server-points.json";
import legalLocal from "../../content/legal.json";
import autoparkLocal from "../../content/autopark.json";
import type { Autopark, LegalDoc, ServerPoint, FaqItem, NewsItem, Server, Site } from "./types";

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL;
const CMS_TOKEN = process.env.CMS_TOKEN;

async function fromCms<T>(collection: string, fallback: T): Promise<T> {
  if (!CMS_URL) return fallback;
  try {
    const res = await fetch(`${CMS_URL.replace(/\/$/, "")}/api/${collection}`, {
      headers: CMS_TOKEN ? { Authorization: `Bearer ${CMS_TOKEN}` } : {},
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch (e) {
    console.warn(`[cms] ${collection}: ошибка загрузки, используется локальный контент`, e);
    return fallback;
  }
}

export const getSite = () => fromCms<Site>("site", siteLocal as Site);
export const getServers = () => fromCms<Server[]>("servers", serversLocal as Server[]);
export const getServerPoints = () => fromCms<ServerPoint[]>("server-points", pointsLocal as ServerPoint[]);
export const getFaq = () => fromCms<FaqItem[]>("faq", faqLocal as FaqItem[]);
export async function getNews() {
  const news = await fromCms<NewsItem[]>("news", newsLocal as NewsItem[]);
  return [...news].sort((a, b) => b.date.localeCompare(a.date));
}
export async function getNewsItem(slug: string) {
  return (await getNews()).find((n) => n.slug === slug);
}
/** Юридический документ с подставленными реквизитами из site.json → legal */
export async function getLegal(kind: "privacy" | "terms"): Promise<LegalDoc & { updated: string }> {
  const [site, docs] = await Promise.all([getSite(), fromCms<Record<string, LegalDoc>>("legal", legalLocal as Record<string, LegalDoc>)]);
  const fill = (t: string) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => (site.legal as Record<string, string>)[k] ?? "");
  const d = docs[kind];
  return { title: d.title, intro: fill(d.intro), sections: d.sections.map((s) => ({ h: s.h, p: s.p.map(fill) })), updated: site.legal.updated };
}
export const getAutopark = () => fromCms<Autopark>("autopark", autoparkLocal as Autopark);
