import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/lib/auth";
import Home from "@/app/page";
import Servers from "@/app/servers/page";
import News from "@/app/news/page";
import NewsItem from "@/app/news/[slug]/page";
import Rules from "@/app/rules/page";
import Faq from "@/app/faq/page";
import MapPage from "@/app/map/page";
import AimPage from "@/app/aim/page";
import DonatePage from "@/app/donate/page";
import DonateInfoPage from "@/app/donate-info/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import NotFound from "@/app/not-found";
import { currentPath } from "./router";

const routes: Record<string, () => Promise<React.ReactNode>> = {
  "/": Home, "/servers/": Servers, "/news/": News, "/rules/": Rules, "/faq/": Faq, "/map/": MapPage, "/aim/": async () => <AimPage />, "/donate/": DonatePage, "/donate-info/": DonateInfoPage, "/privacy/": PrivacyPage, "/terms/": TermsPage,
};

async function resolve(path: string): Promise<React.ReactNode> {
  try {
    if (routes[path]) return await routes[path]();
    const m = path.match(/^\/news\/(.+)\/$/);
    if (m) return await NewsItem({ params: Promise.resolve({ slug: m[1] }) });
  } catch {}
  return <NotFound />;
}

function App() {
  const [page, setPage] = useState<React.ReactNode>(null);
  useEffect(() => {
    let last = "";
    const go = async () => {
      const path = currentPath();
      const anchor = location.hash.slice(1);
      if (path !== last) {
        last = path;
        setPage(await resolve(path));
        if (!/^r\d+$/.test(anchor)) window.scrollTo(0, 0);
      }
      if (/^r\d+$/.test(anchor)) setTimeout(() => document.getElementById(anchor)?.scrollIntoView(), 50);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return (
    <AuthProvider>
      <Header />
      <main>{page}</main>
      <Footer />
    </AuthProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
