export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <path d="M16 2l14 26H2L16 2z" fill="none" stroke="#e5202b" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M16 12v7" stroke="#e5202b" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="16" cy="23" r="1.6" fill="#e5202b" />
      </svg>
      <span className="font-display text-lg font-black tracking-[.08em] text-ice-50">
        DAYZ<span className="text-flare-500">HAM</span>
      </span>
    </span>
  );
}
