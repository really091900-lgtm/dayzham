/**
 * Оплата через внешний API (ваш воркер поверх ЮKassa / CloudPayments / Enot и т. п.).
 * Контракт: POST {PAYMENTS}/checkout  body: { packageId, nickname, email }  → 200 { url }
 * Сайт только перенаправляет на страницу оплаты. Выдачу услуги делает бэкенд по вебхуку
 * платёжного сервиса — никогда не доверяйте подтверждению оплаты из браузера.
 */
import { config } from "./config";

export const paymentsEnabled = () => Boolean(config.paymentsApi);

export async function createCheckout(packageId: string, buyer: { nickname: string; email: string }): Promise<string> {
  if (!config.paymentsApi) throw new Error("Онлайн-оплата ещё подключается. Напишите нам в Discord — оформим вручную.");
  const res = await fetch(`${config.paymentsApi}/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packageId, ...buyer }),
  });
  if (!res.ok) throw new Error(`Не удалось создать платёж (${res.status}). Попробуйте позже.`);
  const { url } = await res.json();
  if (typeof url !== "string" || !/^https:\/\//.test(url)) throw new Error("Некорректный ответ платёжного сервиса");
  return url;
}
