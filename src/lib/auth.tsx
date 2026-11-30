"use client";
/**
 * Авторизация через внешний API (например, Cloudflare Worker со Steam OpenID).
 * Контракт API:
 *   GET  {AUTH}/login?redirect=<url>  → редирект в Steam и обратно, ставит httpOnly cookie
 *   GET  {AUTH}/me                    → 200 { steamId, name, avatar } | 401
 *   POST {AUTH}/logout                → сбрасывает cookie
 * Cookie должна быть SameSite=None; Secure, а API — отдавать CORS с credentials.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { config } from "./config";

export type User = { steamId: string; name: string; avatar?: string };
type AuthState = {
  user: User | null;
  loading: boolean;
  enabled: boolean;
  login: () => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const enabled = Boolean(config.authApi);

  useEffect(() => {
    if (!enabled) return setLoading(false);
    fetch(`${config.authApi}/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [enabled]);

  const login = useCallback(() => {
    if (!enabled) return alert("Авторизация не настроена: задайте NEXT_PUBLIC_AUTH_API_URL");
    window.location.href = `${config.authApi}/login?redirect=${encodeURIComponent(window.location.href)}`;
  }, [enabled]);

  const logout = useCallback(async () => {
    if (enabled) await fetch(`${config.authApi}/logout`, { method: "POST", credentials: "include" }).catch(() => {});
    setUser(null);
  }, [enabled]);

  return <AuthContext.Provider value={{ user, loading, enabled, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
