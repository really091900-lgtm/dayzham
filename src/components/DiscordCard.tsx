"use client";
import { Icon } from "./Icon";
import { LinkButton } from "./ui/Button";
import { config } from "@/lib/config";
import { useDiscord } from "@/lib/discord";
import { asset } from "@/lib/asset";

/** Карточка Discord-сообщества с живым онлайном */
export function DiscordCard() {
  const d = useDiscord();
  return (
    <div className="panel card-fx group relative overflow-hidden p-8 md:p-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#5865F2]/20 blur-3xl transition-colors duration-700 group-hover:bg-[#5865F2]/30" />
      <div className="relative grid gap-8 md:grid-cols-[auto_1fr_auto] md:items-center">
        <img src={asset("/logo.png")} alt="" width={88} height={88} className="h-20 w-20 rounded-2xl shadow-[0_0_40px_-10px_rgba(229,32,43,.8)] md:h-[88px] md:w-[88px]" />
        <div>
          <p className="hud flex items-center gap-2 text-[#8b95ff]"><Icon name="discord" className="h-4 w-4" />Discord-сообщество</p>
          <h3 className="mt-2 font-display text-2xl font-black uppercase text-ice-50 md:text-3xl">{d?.name ?? "DayZHam"}</h3>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            <span className="flex items-center gap-2 text-ice-300">
              <span className="h-2.5 w-2.5 animate-pulse2 rounded-full bg-signal-400 shadow-[0_0_10px_#5ff0b0]" />
              <b className="font-display text-xl text-ice-50 tabular-nums">{d ? d.online : "—"}</b> в сети
            </span>
            <span className="flex items-center gap-2 text-ice-300">
              <span className="h-2.5 w-2.5 rounded-full bg-ice-500" />
              <b className="font-display text-xl text-ice-50 tabular-nums">{d ? d.members : "—"}</b> участников
            </span>
          </div>
        </div>
        <LinkButton href={config.discordUrl} external className="bg-[#5865F2] py-4 hover:bg-[#6d78ff] shadow-[0_0_40px_-10px_rgba(88,101,242,.9)]">
          <Icon name="discord" className="h-5 w-5" /> Вступить
        </LinkButton>
      </div>
    </div>
  );
}
