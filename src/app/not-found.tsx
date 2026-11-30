import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="font-display text-8xl text-blood-500">404</p>
      <h1 className="mt-2 font-display text-3xl uppercase">Вы заблудились в Черноруси</h1>
      <p className="mt-3 text-bone-500">Страница не найдена или была съедена заражёнными.</p>
      <LinkButton href="/" className="mt-8">На главную</LinkButton>
    </section>
  );
}
