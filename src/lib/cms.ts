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
import rulesLocal from "../../content/rules.json";
import faqLocal from "../../content/faq.json";
import pointsLocal from "../../content/server-points.json";
import type { ServerPoint, FaqItem, NewsItem, RuleSection, Server, Site } from "./types";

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
export const getRules = () => fromCms<RuleSection[]>("rules", rulesLocal as RuleSection[]);
export const getServerPoints = () => fromCms<ServerPoint[]>("server-points", pointsLocal as ServerPoint[]);
export const getFaq = () => fromCms<FaqItem[]>("faq", faqLocal as FaqItem[]);
export async function getNews() {
  const news = await fromCms<NewsItem[]>("news", newsLocal as NewsItem[]);
  return [...news].sort((a, b) => b.date.localeCompare(a.date));
}
export async function getNewsItem(slug: string) {
  return (await getNews()).find((n) => n.slug === slug);
}
