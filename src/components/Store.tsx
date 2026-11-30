"use client";
import * as Tabs from "@radix-ui/react-tabs";
import * as Dialog from "@radix-ui/react-dialog";
import clsx from "clsx";
import { useState } from "react";
import { Icon } from "./Icon";
import { Button } from "./ui/Button";
import { useAuth } from "@/lib/auth";
import { createCheckout } from "@/lib/payments";
import type { StorePackage } from "@/lib/types";

const categories = [
  { id: "privileges", label: "Привилегии" },
  { id: "currency", label: "Валюта" },
  { id: "other", label: "Разное" },
] as const;

const fmt = (p: StorePackage) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: p.currency, maximumFractionDigits: 0 }).format(p.price);

function Checkout({ pkg, onClose }: { pkg: StorePackage | null; onClose: () => void }) {
  const { user, login } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);

  const pay = async () => {
    if (!pkg || !user) return;
    setBusy(true);
    setError(null);
    try {
      window.location.href = await createCheckout(pkg.id, user.steamId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка");
      setBusy(false);
    }
  };

  return (
    <Dialog.Root open={!!pkg} onOpenChange={(o) => { if (!o) { onClose(); setError(null); setAgree(false); } }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-sm border border-ink-600 bg-ink-900 p-6 shadow-2xl">
          {pkg && (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <Dialog.Title className="font-display text-2xl uppercase">{pkg.name}</Dialog.Title>
                  <Dialog.Description className="text-sm text-bone-500">{pkg.period}</Dialog.Description>
                </div>
                <Dialog.Close aria-label="Закрыть" className="text-bone-500 hover:text-bone-100"><Icon name="x" /></Dialog.Close>
              </div>
              <ul className="my-5 space-y-2 text-sm">
                {pkg.perks.map((p) => (
                  <li key={p} className="flex gap-2"><Icon name="check" className="h-4 w-4 shrink-0 text-moss-400" />{p}</li>
                ))}
              </ul>
              <div className="mb-5 flex items-baseline justify-between border-t border-ink-700 pt-4">
                <span className="text-bone-500">Итого</span>
                <span className="font-display text-3xl text-bone-100">{fmt(pkg)}</span>
              </div>
              {!user ? (
                <>
                  <p className="mb-4 text-sm text-bone-500">Войдите через Steam, чтобы покупка начислилась на ваш аккаунт.</p>
                  <Button onClick={login} className="w-full">Войти через Steam</Button>
                </>
              ) : (
                <>
                  <p className="mb-3 text-xs text-bone-500">Начисление на Steam ID <span className="text-bone-300">{user.steamId}</span></p>
                  <label className="mb-4 flex items-start gap-2 text-xs text-bone-500">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-blood-500" />
                    Я согласен с правилами проекта и условиями пожертвования
                  </label>
                  <Button onClick={pay} disabled={busy || !agree} className="w-full">{busy ? "Переход к оплате…" : "Оплатить"}</Button>
                </>
              )}
              {error && <p className="mt-3 text-sm text-blood-400">{error}</p>}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Store({ packages }: { packages: StorePackage[] }) {
  const [selected, setSelected] = useState<StorePackage | null>(null);
  return (
    <>
      <Tabs.Root defaultValue="privileges">
        <Tabs.List className="mb-8 flex gap-1 border-b border-ink-700" aria-label="Категории">
          {categories.map((c) => (
            <Tabs.Trigger key={c.id} value={c.id} className="-mb-px border-b-2 border-transparent px-5 py-3 font-display text-sm uppercase tracking-wider text-bone-500 hover:text-bone-100 data-[state=active]:border-blood-500 data-[state=active]:text-bone-100">
              {c.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {categories.map((c) => (
          <Tabs.Content key={c.id} value={c.id} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {packages.filter((p) => p.category === c.id).map((p) => (
              <div key={p.id} className={clsx("relative flex flex-col rounded-sm border bg-ink-800/70 p-6", p.featured ? "border-blood-500" : "border-ink-700")}>
                {p.featured && <span className="absolute -top-3 left-6 bg-blood-500 px-2 py-0.5 font-display text-xs uppercase tracking-wider">Хит</span>}
                <h3 className="font-display text-2xl uppercase">{p.name}</h3>
                <p className="text-sm text-bone-500">{p.period}</p>
                <p className="my-5 font-display text-4xl text-bone-100">{fmt(p)}</p>
                <ul className="mb-6 flex-1 space-y-2 text-sm text-bone-300">
                  {p.perks.map((perk) => (
                    <li key={perk} className="flex gap-2"><Icon name="check" className="h-4 w-4 shrink-0 text-moss-400" />{perk}</li>
                  ))}
                </ul>
                <Button variant={p.featured ? "primary" : "outline"} onClick={() => setSelected(p)}>Купить</Button>
              </div>
            ))}
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <Checkout pkg={selected} onClose={() => setSelected(null)} />
    </>
  );
}
