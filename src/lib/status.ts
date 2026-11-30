"use client";
/** Онлайн серверов через публичный API BattleMetrics (CORS разрешён, ключ не нужен). */
import { useEffect, useState } from "react";
import type { Server } from "./types";

export type ServerStatus = { online: boolean; players: number; maxPlayers: number; known: boolean };

async function fetchStatus(s: Server): Promise<ServerStatus> {
  if (!s.battlemetricsId) return { online: false, players: 0, maxPlayers: s.maxPlayers, known: false };
  const res = await fetch(`https://api.battlemetrics.com/servers/${s.battlemetricsId}`);
  if (!res.ok) throw new Error();
  const a = (await res.json()).data.attributes;
  return { online: a.status === "online", players: a.players, maxPlayers: a.maxPlayers, known: true };
}

export function useServerStatus(servers: Server[], intervalMs = 60_000) {
  const [status, setStatus] = useState<Record<string, ServerStatus>>({});
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const entries = await Promise.all(
        servers.map(async (s) => {
          try {
            return [s.id, await fetchStatus(s)] as const;
          } catch {
            return [s.id, { online: false, players: 0, maxPlayers: s.maxPlayers, known: false }] as const;
          }
        }),
      );
      if (alive) setStatus(Object.fromEntries(entries));
    };
    load();
    const t = setInterval(load, intervalMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [servers, intervalMs]);
  return status;
}
