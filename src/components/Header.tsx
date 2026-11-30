"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { LinkButton } from "./ui/Button";
import { useAuth } from "@/lib/auth";
import { nav } from "@/lib/nav";

function UserMenu({ full }: { full?: boolean }) {
  const { user, loading, login, logout } = useAuth();
  if (loading) return <div className="h-11 w-11 animate-pulse bg-night-700" />;
  if (!user)
    return (
      <button onClick={login} className={clsx("flex h-11 items-center justify-center gap-2 text-ice-300 rounded-xl ring-1 ring-inset ring-ice-100/15 transition-colors hover:text-flare-400 hover:ring-flare-500", full ? "w-full px-4" : "w-11")} aria-label="Войти через Discord" title="Войти через Discord">
        <Icon name="discord" className="h-[18px] w-[18px]" />
        {full && <span className="font-display text-xs uppercase tracking-wider">Войти через Discord</span>}
      </button>
    );
  return (
    <Dropdown.Root>
      <Dropdown.Trigger className="flex h-11 items-center gap-2 px-2 rounded-xl ring-1 ring-inset ring-ice-100/15 hover:ring-flare-500 focus:outline-none">
        {user.avatar ? <img src={user.avatar} alt="" className="h-7 w-7" /> : <Icon name="user" />}
        <span className="max-w-[110px] truncate text-sm">{user.name}</span>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={8} className="panel z-50 min-w-[220px] p-1 text-sm shadow-2xl">
          <Dropdown.Label className="hud px-3 py-2">Discord ID {user.id}</Dropdown.Label>
          <Dropdown.Separator className="my-1 h-px bg-night-600" />
          <Dropdown.Item onSelect={logout} className="cursor-pointer px-3 py-2 text-flare-400 outline-none data-[highlighted]:bg-night-700">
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
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={clsx("fixed inset-x-0 top-0 z-40 transition-all duration-300", scrolled ? "bg-night-950/80 py-3 backdrop-blur-xl" : "py-6")}>
      <div className={clsx("pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-flare-500/40 to-transparent transition-opacity", scrolled ? "opacity-100" : "opacity-0")} />
      <div className="container flex items-center justify-between gap-6">
        <Link href="/" aria-label="DAYZHAM — на главную"><Logo /></Link>

        <nav className="hidden items-center xl:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={clsx("relative px-3.5 py-2 font-display text-[11px] font-semibold uppercase tracking-[.16em] transition-colors", isActive(n.href) ? "text-ice-50" : "text-ice-500 hover:text-ice-100")}>
              {isActive(n.href) && <span className="absolute left-1/2 top-full h-1 w-1 -translate-x-1/2 bg-flare-500" />}
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <UserMenu />
          <LinkButton href="/servers/" className="py-3">Играть</LinkButton>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="flex h-11 w-11 items-center justify-center text-ice-100 rounded-xl ring-1 ring-inset ring-ice-100/15 xl:hidden" aria-label="Открыть меню">
            <Icon name="menu" className="h-5 w-5" />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-night-950/80 backdrop-blur-sm" />
            <Dialog.Content className="grid-bg fixed inset-0 z-50 flex flex-col bg-night-950 p-6">
              <div className="flex items-center justify-between">
                <Logo />
                <Dialog.Close className="flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ring-ice-100/15" aria-label="Закрыть"><Icon name="x" /></Dialog.Close>
              </div>
              <Dialog.Title className="sr-only">Меню</Dialog.Title>
              <Dialog.Description className="sr-only">Навигация по сайту</Dialog.Description>
              <nav className="mt-12 flex flex-col">
                {nav.map((n, i) => (
                  <Link key={n.href} href={n.href} className={clsx("flex items-baseline gap-4 border-b border-night-700 py-4 font-display text-3xl font-bold uppercase", isActive(n.href) ? "text-flare-500" : "text-ice-100")}>
                    <span className="hud">{String(i + 1).padStart(2, "0")}</span>{n.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto grid gap-3">
                <UserMenu full />
                <LinkButton href="/servers/">Играть</LinkButton>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
