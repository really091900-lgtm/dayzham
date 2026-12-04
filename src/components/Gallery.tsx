"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Icon } from "./Icon";
import { asset } from "@/lib/asset";

/** Картинки новости: по клику — просмотр на весь экран, листание стрелками */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length));
  return (
    <>
      <div className="grid gap-4">
        {images.map((src, i) => (
          <button key={src} onClick={() => setOpen(i)} className="group relative overflow-hidden rounded-2xl ring-1 ring-night-600 transition-all hover:ring-flare-500" aria-label={`Открыть фото ${i + 1} на весь экран`}>
            <img src={asset(src)} alt={`${title} — фото ${i + 1}`} loading="lazy" className="block w-full transition-transform duration-700 group-hover:scale-[1.02]" />
            <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-night-950/80 text-ice-100 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"><Icon name="plus" className="h-4 w-4" /></span>
          </button>
        ))}
      </div>
      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-night-950/95 backdrop-blur" />
          <Dialog.Content className="fixed inset-0 z-50 flex items-center justify-center p-4 outline-none"
            onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <Dialog.Description className="sr-only">Фото {open !== null ? open + 1 : ""} из {images.length}</Dialog.Description>
            {open !== null && <img src={asset(images[open])} alt={`${title} — фото ${open + 1}`} className="max-h-[88vh] max-w-full animate-rise rounded-2xl shadow-2xl" />}
            <Dialog.Close className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-night-800 text-ice-100 hover:bg-flare-500" aria-label="Закрыть"><Icon name="x" /></Dialog.Close>
            {images.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-xl bg-night-800 text-ice-100 hover:bg-flare-500" aria-label="Предыдущее фото"><Icon name="arrow" className="h-5 w-5 rotate-180" /></button>
                <button onClick={() => go(1)} className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-xl bg-night-800 text-ice-100 hover:bg-flare-500" aria-label="Следующее фото"><Icon name="arrow" className="h-5 w-5" /></button>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
