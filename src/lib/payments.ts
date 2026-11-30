/**
 * Платежи через внешний API (Tebex Headless, или свой Worker поверх Stripe / ЮKassa / Enot).
 * Контракт:
 *   POST {PAYMENTS}/checkout  body: { packageId, steamId }  → 200 { url }
 * Сайт только перенаправляет на страницу оплаты. Начисление делает бэкенд по вебхуку
 * платёжки — никогда не доверяйте подтверждению оплаты с клиента.
 */
import { config } from "./config";

export async function createCheckout(packageId: string, steamId: string): Promise<string> {
  if (!config.paymentsApi) throw new Error("Платежи не настроены: задайте NEXT_PUBLIC_PAYMENTS_API_URL");
  const res = await fetch(`${config.paymentsApi}/checkout`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packageId, steamId }),
  });
  if (!res.ok) throw new Error(`Ошибка оплаты (${res.status})`);
  const { url } = await res.json();
  if (typeof url !== "string" || !/^https:\/\//.test(url)) throw new Error("Некорректный ответ платёжного API");
  return url;
}
