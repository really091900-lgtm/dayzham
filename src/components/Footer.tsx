import Link from "next/link";
import { nav } from "@/lib/nav";
import { config } from "@/lib/config";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-night-700 bg-night-900">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-ice-500">Сервера DayZ, где каждая ночь может стать последней. Честные правила, живое сообщество.</p>
          <a href={config.discordUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm text-ice-300 hover:text-flare-400">
            <Icon name="discord" /> Discord сообщества
          </a>
        </div>
        <div>
          <p className="hud mb-4">Навигация</p>
          <ul className="space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}><Link href={n.href} className="text-ice-300 hover:text-flare-400">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="hud mb-4">Документы</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/donate-info/" className="text-ice-300 hover:text-flare-400">О донате и услугах</Link></li>
            <li><Link href="/terms/" className="text-ice-300 hover:text-flare-400">Пользовательское соглашение</Link></li>
            <li><Link href="/privacy/" className="text-ice-300 hover:text-flare-400">Политика конфиденциальности</Link></li>
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-ice-700">DAYZHAM не связан с Bohemia Interactive. DayZ® — товарный знак Bohemia Interactive a.s.</p>
        </div>
      </div>
      <p aria-hidden className="text-outline pointer-events-none select-none whitespace-nowrap text-center font-display text-[22vw] font-black leading-[.8] tracking-tight">DAYZHAM</p>
      <div className="border-t border-night-700">
        <div className="container hud flex flex-wrap justify-between gap-2 py-5">
          <span>© {new Date().getFullYear()} DAYZHAM</span>
          <span>51.2°N · 36.8°E · Чернорусь</span>
        </div>
      </div>
    </footer>
  );
}
