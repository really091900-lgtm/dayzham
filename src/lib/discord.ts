"use client";
/** Живые цифры Discord-сервера по коду приглашения (публичный API Discord, ключ не нужен). */
import { useEffect, useState } from "react";
import { config } from "./config";

export type DiscordInfo = { name: string; members: number; online: number; icon?: string; expires?: string | null };

export const inviteCode = () => config.discordUrl.match(/discord(?:\.gg|(?:app)?\.com\/invite)\/([\w-]+)/i)?.[1] ?? "";

export function useDiscord(refreshMs = 120_000) {
  const [info, setInfo] = useState<DiscordInfo | null>(null);
  useEffect(() => {
    const code = inviteCode();
    if (!code) return;
    let alive = true;
    const load = () =>
      fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!alive || !d?.guild) return;
          setInfo({
            name: d.guild.name,
            members: d.approximate_member_count ?? 0,
            online: d.approximate_presence_count ?? 0,
            icon: d.guild.icon ? `https://cdn.discordapp.com/icons/${d.guild.id}/${d.guild.icon}.png?size=128` : undefined,
            expires: d.expires_at,
          });
        })
        .catch(() => {});
    load();
    const t = setInterval(load, refreshMs);
    return () => { alive = false; clearInterval(t); };
  }, [refreshMs]);
  return info;
}
