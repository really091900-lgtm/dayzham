/** @type {import('next').NextConfig} */
// Для GitHub Pages сайт живёт в подпапке (/dayzham) — задаётся в CI через NEXT_PUBLIC_BASE_PATH.
// Для Cloudflare Pages / своего домена переменную не задавайте.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export", // статический экспорт в out/
  images: { unoptimized: true },
  trailingSlash: true,
  basePath,
};
export default nextConfig;
