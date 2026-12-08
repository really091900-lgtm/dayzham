export type Feature = { title: string; text: string; icon: string };
export type Site = {
  name: string;
  tagline: string;
  description: string;
  stats: { label: string; value: string }[];
  ticker: string[];
  legal: { operator: string; status: string; inn: string; email: string; site: string; updated: string };
  features: Feature[];
};
export type Server = {
  id: string;
  name: string;
  map: string;
  ip: string;
  port: number;
  mode: string;
  battlemetricsId?: string;
  maxPlayers: number;
};
export type NewsItem = { slug: string; title: string; date: string; tag: string; excerpt: string; body: string; images?: string[] };
export type RuleSection = { section: string; items: string[] };
export type FaqItem = { q: string; a: string };
export type ServerPoint = { id: string; name: string; type: "trader" | "blackmarket"; x: number; z: number; note: string };
export type LegalDoc = { title: string; intro: string; sections: { h: string; p: string[] }[] };
export type Autopark = {
  intro: string; note: string;
  categories: { id: string; title: string; count: number; image: string; text: string; tags: string[] }[];
};
