// Хеш-роутинг для превью: "/servers/" <-> "#servers", "/news/slug/" <-> "#news-slug"
export function toHash(href: string) {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const parts = href.split("/").filter(Boolean);
  if (!parts.length) return "#home";
  return "#" + parts.join("-");
}
export function currentPath() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === "home") return "/";
  if (/^r\d+$/.test(h)) return "/rules/";
  const [first, ...rest] = h.split("-");
  if (first === "news" && rest.length) return `/news/${rest.join("-")}/`;
  return `/${h}/`;
}
