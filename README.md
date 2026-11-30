# DAYZHAM — сайт DayZ проекта

Next.js 15 (App Router, static export) · Tailwind CSS · Radix UI · Headless CMS · Cloudflare Pages.

## Запуск
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # статический сайт в ./out
```

## Страницы
`/` главная · `/servers` мониторинг и подключение · `/store` магазин · `/news` + `/news/[slug]` · `/rules` · `/faq`

## Контент (Headless CMS)
- Без настройки контент берётся из `content/*.json`: редактируйте сервера, новости, правила, FAQ, товары.
- Для CMS задайте `NEXT_PUBLIC_CMS_URL` и `CMS_TOKEN`. Коллекции: `site`, `servers`, `news`, `rules`, `faq`, `store-packages`
  (поля как в JSON). Ответ может быть массивом или `{ data: [...] }` (Strapi). См. `src/lib/cms.ts`.
- В CMS настройте вебхук на **Deploy Hook** Cloudflare Pages, чтобы сайт пересобирался после публикации.

## Динамика через внешние API
| Что | Переменная | Контракт |
|---|---|---|
| Онлайн серверов | `battlemetricsId` в `servers.json` | публичный API BattleMetrics, запрос из браузера |
| Авторизация (Steam) | `NEXT_PUBLIC_AUTH_API_URL` | `GET /login?redirect=`, `GET /me` → `{steamId,name,avatar}`, `POST /logout` |
| Платежи | `NEXT_PUBLIC_PAYMENTS_API_URL` | `POST /checkout {packageId, steamId}` → `{url}` |

Auth API должен ставить cookie `HttpOnly; Secure; SameSite=None` и отдавать CORS с `Access-Control-Allow-Credentials: true`
для домена сайта. Выдачу покупок делайте на бэкенде по вебхуку платёжки (Tebex / ЮKassa / Stripe), а не по редиректу с клиента.

## Деплой на Cloudflare Pages
1. Залейте репозиторий на GitHub → Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Framework preset: **Next.js (Static HTML Export)**, Build command: `npm run build`, Output directory: `out`.
3. Environment variables: значения из `.env.example`. Node version: `NODE_VERSION=22`.
