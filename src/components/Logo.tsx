import { asset } from "@/lib/asset";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={asset("/logo.png")} alt="" width={36} height={36} className="h-9 w-9 rounded-lg shadow-[0_0_24px_-6px_rgba(229,32,43,.7)]" />
      <span className="font-display text-lg font-black tracking-[.08em] text-ice-50">
        DAYZ<span className="text-flare-500">HAM</span>
      </span>
    </span>
  );
}
