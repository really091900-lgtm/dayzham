import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSite } from "@/lib/cms";
import { config } from "@/lib/config";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: { default: `${site.name} — DayZ сервера`, template: `%s | ${site.name}` },
    description: site.description,
    metadataBase: config.siteUrl ? new URL(config.siteUrl) : undefined,
    openGraph: { title: `${site.name} — DayZ сервер`, description: site.description, type: "website", locale: "ru_RU", siteName: site.name,
      ...(config.siteUrl ? { images: [{ url: "/og.jpg", width: 1200, height: 630, alt: site.name }] } : {}) },
    twitter: { card: "summary_large_image", title: site.name, description: site.description, ...(config.siteUrl ? { images: ["/og.jpg"] } : {}) },
    icons: {
      icon: [{ url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/favicon-32.png`, sizes: "32x32" }, { url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icon-192.png`, sizes: "192x192" }],
      apple: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/apple-touch-icon.png`,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
                  <Header />
          <main>{children}</main>
          <Footer />
              </body>
    </html>
  );
}
