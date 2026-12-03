"use client";
import * as Tabs from "@radix-ui/react-tabs";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { Icon } from "./Icon";
import { Button, LinkButton } from "./ui/Button";
import { Reveal } from "./Reveal";
import { config } from "@/lib/config";
import { createCheckout, paymentsEnabled } from "@/lib/payments";
import type { DonatePackage } from "@/lib/types";

const CATS = [
  { id: "privileges", label: "Привилегии" },
  { id: "currency", label: "Валюта" },
  { id: "kits", label: "Наборы и прочее" },
] as const;

export const rub = (n: number) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(n);
const NICK = /^[\p{L}\p{N}_\-. ]{2,32}$/u;
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Checkout({ pkg, onClose }: { pkg: DonatePackage | null; onClose: () => void }) {
  const [nick, setNick] = useState("");
  const [mail, setMail] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const nickOk = NICK.test(nick.trim()), mailOk = MAIL.test(mail.trim());
  const ready = nickOk && mailOk && agree;
  const online = paymentsEnabled();

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!pkg || !ready) return;
    setBusy(true); setError(null);
    try {
      window.location.href = await createCheckout(pkg.id, { nickname: nick.trim(), email: mail.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка оплаты");
      setBusy(false);
    }
  };

  const field = "h-12 w-full rounded-xl bg-night-950 px-4 text-base text-ice-50 ring-1 ring-inset ring-night-600 placeholder:text-ice-700 focus:outline-none focus:ring-flare-500";

  return (
    <Dialog.Root open={!!pkg} onOpenChange={(o) => { if (!o) { onClose(); setError(null); setTouched(false); setBusy(false); } }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-night-950/80 backdrop-blur-sm data-[state=open]:animate-[fadeIn_.2s_ease]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[min(460px,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-night-900 p-6 shadow-2xl ring-1 ring-night-600 md:p-8">
          {pkg && (
            <form onSubmit={pay} noValidate>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="hud text-flare-400">Оформление</p>
                  <Dialog.Title className="mt-1 font-display text-2xl font-black uppercase text-ice-50">{pkg.name}</Dialog.Title>
                  <Dialog.Description className="text-sm text-ice-500">{pkg.period}</Dialog.Description>
                </div>
                <Dialog.Close type="button" aria-label="Закрыть" className="flex h-10 w-10 items-center justify-center rounded-xl text-ice-500 hover:bg-night-700 hover:text-ice-50"><Icon name="x" /></Dialog.Close>
              </div>

              <ul className="my-5 space-y-2 rounded-2xl bg-night-950/60 p-4 text-sm text-ice-300">
                {pkg.perks.map((p) => <li key={p} className="flex gap-2"><Icon name="check" className="h-4 w-4 shrink-0 text-signal-400" />{p}</li>)}
              </ul>

              <label htmlFor="d-nick" className="hud">Игровой никнейм</label>
              <input id="d-nick" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Как в игре" autoComplete="nickname" className={clsx(field, "mt-2")} aria-invalid={touched && !nickOk} />
              {touched && !nickOk && <p className="mt-1.5 text-xs text-flare-400">Укажите никнейм: 2–32 символа.</p>}

              <label htmlFor="d-mail" className="hud mt-4 block">E-mail для чека</label>
              <input id="d-mail" type="email" inputMode="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="you@mail.ru" autoComplete="email" className={clsx(field, "mt-2")} aria-invalid={touched && !mailOk} />
              {touched && !mailOk && <p className="mt-1.5 text-xs text-flare-400">Укажите корректный e-mail.</p>}

              <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-ice-300">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-flare-500" />
                <span>
                  Принимаю <Link href="/terms/" target="_blank" className="text-flare-400 underline hover:text-flare-300">пользовательское соглашение</Link> и даю согласие на обработку данных по <Link href="/privacy/" target="_blank" className="text-flare-400 underline hover:text-flare-300">политике конфиденциальности</Link>
                </span>
              </label>
              {touched && !agree && <p className="mt-1.5 text-xs text-flare-400">Нужно согласие с условиями.</p>}

              <div className="mt-6 flex items-baseline justify-between border-t border-night-700 pt-5">
                <span className="text-ice-500">К оплате</span>
                <span className="font-display text-3xl font-black text-ice-50">{rub(pkg.price)}</span>
              </div>
              <Button type="submit" disabled={busy} className="mt-5 w-full py-4">{busy ? "Переход к оплате…" : "Перейти к оплате"}</Button>
              {!online && !error && <p className="mt-3 text-center text-xs text-ice-500">Онлайн-оплата скоро заработает. Пока можно оформить через Discord.</p>}
              {error && (
                <div className="mt-4 rounded-xl bg-flare-500/10 p-4 text-sm text-ice-100 ring-1 ring-inset ring-flare-500/40">
                  {error}
                  {!online && <LinkButton href={config.discordUrl} external variant="outline" className="mt-3 w-full"><Icon name="discord" className="h-4 w-4" /> Написать в Discord</LinkButton>}
                </div>
              )}
              <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ice-700"><Icon name="shield" className="h-3.5 w-3.5" />Оплата на защищённой странице платёжного сервиса</p>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Donate({ packages }: { packages: DonatePackage[] }) {
  const [sel, setSel] = useState<DonatePackage | null>(null);
  return (
    <>
      <Tabs.Root defaultValue="privileges">
        <Tabs.List className="mb-10 inline-flex flex-wrap gap-1 rounded-2xl bg-night-900 p-1.5 ring-1 ring-night-600" aria-label="Категории">
          {CATS.map((c) => (
            <Tabs.Trigger key={c.id} value={c.id}
              className="rounded-xl px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-ice-500 transition-all hover:text-ice-100 data-[state=active]:bg-flare-500 data-[state=active]:text-white data-[state=active]:shadow-[0_0_30px_-8px_rgba(229,32,43,.9)]">
              {c.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {CATS.map((c) => (
          <Tabs.Content key={c.id} value={c.id} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {packages.filter((p) => p.category === c.id).map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <article className={clsx("panel card-fx group relative flex h-full flex-col overflow-hidden p-7", p.featured && "ring-1 ring-flare-500/60")}>
                  {p.featured && <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-flare-500/20 blur-3xl" />}
                  <div className="relative flex items-center justify-between">
                    <span className="hud">{p.period}</span>
                    {p.featured && <span className="rounded-full bg-flare-500 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">Хит</span>}
                  </div>
                  <h3 className="relative mt-4 font-display text-2xl font-black uppercase text-ice-50">{p.name}</h3>
                  <p className="relative mt-4 font-display text-4xl font-black text-ice-50">{rub(p.price)}</p>
                  <ul className="relative mb-8 mt-6 flex-1 space-y-2.5 text-sm text-ice-300">
                    {p.perks.map((perk) => <li key={perk} className="flex gap-2.5"><Icon name="check" className="h-4 w-4 shrink-0 text-signal-400" />{perk}</li>)}
                  </ul>
                  <Button variant={p.featured ? "primary" : "outline"} onClick={() => setSel(p)} className="relative w-full">Купить</Button>
                </article>
              </Reveal>
            ))}
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <Checkout pkg={sel} onClose={() => setSel(null)} />
    </>
  );
}
