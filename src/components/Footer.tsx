import Link from "next/link";
import { nav } from "@/lib/nav";
import { config } from "@/lib/config";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-700 bg-ink-900">
      <div className="container grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl">DAYZ<span className="text-blood-500">HAM</span></p>
          <p className="mt-3 max-w-xs text-sm text-bone-500">Сервера DayZ с честным PvP, базами и живым сообществом.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {nav.map((n) => (
            <li key={n.href}><Link href={n.href} className="text-bone-300 hover:text-moss-400">{n.label}</Link></li>
          ))}
        </ul>
        <div className="text-sm">
          <a href={config.discordUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-bone-300 hover:text-moss-400">
            <Icon name="discord" /> Наш Discord
          </a>
          <p className="mt-4 text-xs text-bone-500">
            DAYZHAM не связан с Bohemia Interactive. DayZ® — товарный знак Bohemia Interactive a.s.
          </p>
        </div>
      </div>
      <div className="border-t border-ink-700 py-4 text-center text-xs text-bone-500">© {new Date().getFullYear()} DAYZHAM</div>
    </footer>
  );
}
