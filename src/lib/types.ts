export type Feature = { title: string; text: string; icon: string };
export type Site = {
  name: string;
  tagline: string;
  description: string;
  stats: { label: string; value: string }[];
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
export type NewsItem = { slug: string; title: string; date: string; tag: string; excerpt: string; body: string };
export type RuleSection = { section: string; items: string[] };
export type FaqItem = { q: string; a: string };
export type StorePackage = {
  id: string;
  name: string;
  price: number;
  currency: string;
  period: string;
  category: "privileges" | "currency" | "other";
  featured?: boolean;
  perks: string[];
};
