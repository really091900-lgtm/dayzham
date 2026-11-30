/** @type {import('next').NextConfig} */
const nextConfig = {
  // Статический экспорт для Cloudflare Pages (папка out/)
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
