"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { Button } from "./ui/Button";
import { useAuth } from "@/lib/auth";
import { nav } from "@/lib/nav";


function UserMenu() {
  const { user, loading, login, logout } = useAuth();
  if (loading) return <div className="h-10 w-28 animate-pulse rounded-sm bg-ink-700" />;
  if (!user)
    return (
      <Button onClick={login} variant="outline" className="px-4">
        <Icon name="user" className="h-4 w-4" /> Войти через Steam
      </Button>
    );
  return (
    <Dropdown.Root>
      <Dropdown.Trigger className="flex items-center gap-2 rounded-sm border border-ink-600 px-3 py-1.5 text-sm hover:border-moss-500 focus:outline-none">
        {user.avatar ? <img src={user.avatar} alt="" className="h-7 w-7 rounded-sm" /> : <Icon name="user" />}
        <span className="max-w-[120px] truncate">{user.name}</span>
        <Icon name="chevron" className="h-4 w-4" />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={8} className="z-50 min-w-[200px] rounded-sm border border-ink-600 bg-ink-800 p-1 text-sm shadow-xl">
          <Dropdown.Label className="px-3 py-2 text-xs text-bone-500">Steam ID: {user.steamId}</Dropdown.Label>
          <Dropdown.Separator className="my-1 h-px bg-ink-600" />
          <Dropdown.Item asChild className="block cursor-pointer rounded-sm px-3 py-2 outline-none data-[highlighted]:bg-ink-700">
            <Link href="/store/">Магазин</Link>
          </Dropdown.Item>
          <Dropdown.Item onSelect={logout} className="cursor-pointer rounded-sm px-3 py-2 text-blood-400 outline-none data-[highlighted]:bg-ink-700">
            Выйти
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={clsx("fixed inset-x-0 top-0 z-40 transition-colors", scrolled ? "border-b border-ink-700 bg-ink-950/90 backdrop-blur" : "bg-transparent")}>
      <div className="container flex h-16 items-center justify-between gap-6">
        <Link href="/" className="font-display text-2xl tracking-wider text-bone-100">
          DAYZ<span className="text-blood-500">HAM</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={clsx("px-3 py-2 font-display text-sm uppercase tracking-wider transition-colors", isActive(n.href) ? "text-moss-400" : "text-bone-300 hover:text-bone-100")}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block">
          <UserMenu />
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="p-2 text-bone-100 lg:hidden" aria-label="Меню">
            <Icon name="menu" className="h-6 w-6" />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col gap-2 border-l border-ink-700 bg-ink-900 p-6">
              <div className="mb-6 flex items-center justify-between">
                <Dialog.Title className="font-display text-xl">Меню</Dialog.Title>
                <Dialog.Close aria-label="Закрыть"><Icon name="x" /></Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">Навигация по сайту</Dialog.Description>
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className={clsx("py-2 font-display text-lg uppercase", isActive(n.href) ? "text-moss-400" : "text-bone-300")}>
                  {n.label}
                </Link>
              ))}
              <div className="mt-auto"><UserMenu /></div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
