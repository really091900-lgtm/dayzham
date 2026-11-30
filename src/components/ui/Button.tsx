import clsx from "clsx";
import Link from "next/link";
import { forwardRef } from "react";

type Variant = "primary" | "ghost" | "outline";
const styles: Record<Variant, string> = {
  primary: "bg-blood-500 text-bone-100 hover:bg-blood-400 shadow-[0_0_30px_-8px_rgba(196,56,31,.8)]",
  outline: "border border-bone-500/40 text-bone-100 hover:border-moss-400 hover:text-moss-400",
  ghost: "text-bone-300 hover:text-bone-100 hover:bg-ink-700",
};
export const buttonClass = (variant: Variant = "primary", className?: string) =>
  clsx(
    "inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 font-display text-sm uppercase tracking-wider transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-moss-400",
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
