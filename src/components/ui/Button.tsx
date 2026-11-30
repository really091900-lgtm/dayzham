import clsx from "clsx";
import Link from "next/link";
import { forwardRef } from "react";

type Variant = "primary" | "ghost" | "outline";
const styles: Record<Variant, string> = {
  primary: "shine rounded-xl bg-flare-500 text-white hover:bg-flare-400 hover:-translate-y-0.5 shadow-[0_0_40px_-10px_rgba(229,32,43,.9)]",
  outline: "shine rounded-xl bg-ice-100/[.04] text-ice-100 ring-1 ring-inset ring-ice-100/20 hover:ring-flare-500 hover:text-ice-50 hover:-translate-y-0.5",
  ghost: "text-ice-300 hover:text-flare-400",
};
export const buttonClass = (variant: Variant = "primary", className?: string) =>
  clsx(
    "group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 font-display text-[12px] font-semibold uppercase tracking-[.12em] transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flare-500",
    styles[variant],
    className,
  );

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };
export const Button = forwardRef<HTMLButtonElement, Props>(({ variant, className, ...rest }, ref) => (
  <button ref={ref} className={buttonClass(variant, className)} {...rest} />
));
Button.displayName = "Button";

export function LinkButton({ href, variant, className, children, external }: { href: string; variant?: Variant; className?: string; children: React.ReactNode; external?: boolean }) {
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, className)}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
