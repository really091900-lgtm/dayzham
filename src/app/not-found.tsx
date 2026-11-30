import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="grid-bg flex min-h-[90vh] flex-col items-center justify-center px-5 text-center">
      <p className="hud text-flare-400">Сигнал потерян</p>
      <p className="mt-4 font-display text-[30vw] font-black leading-none text-flare-500 [text-shadow:0_0_80px_rgba(229,32,43,.35)] md:text-[14rem]">404</p>
      <h1 className="font-display text-2xl font-bold uppercase text-ice-50 md:text-3xl">Ты забрёл не туда</h1>
      <p className="mt-3 max-w-md text-ice-500">Этой страницы нет на карте. Возможно, её уже залутали.</p>
      <LinkButton href="/" className="mt-10">Вернуться на базу</LinkButton>
    </section>
  );
}
