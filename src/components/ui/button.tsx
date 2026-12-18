import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

type Variant = "primary" | "brand" | "social" | "outline" | "danger" | "danger-outline" | "ghost";
type Size = "lg" | "md" | "sm";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  block?: boolean;
}

// Values from the Figma "Button" component: 48px / r8 / Geist 600 16/24 (lg).
const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-white hover:bg-[#2b2a31] disabled:bg-disabled disabled:text-faint",
  brand: "bg-brand text-white hover:bg-[#4b22ee] disabled:bg-disabled disabled:text-faint",
  social: "border border-line bg-soft text-heading hover:bg-[#f3f2ee] rounded-xl",
  outline: "border border-line bg-white text-ink hover:bg-soft disabled:text-faint",
  danger: "bg-danger text-white hover:bg-[#c42b26] disabled:bg-disabled disabled:text-faint",
  "danger-outline": "border border-danger bg-white text-danger hover:bg-danger-soft",
  ghost: "text-ink hover:bg-soft",
};

const sizes: Record<Size, string> = {
  lg: "h-12 px-6 text-base leading-6 font-semibold rounded-md",
  md: "h-10 px-4 text-sm leading-5 font-semibold rounded-md",
  sm: "h-8 px-3 text-[13px] leading-[17px] font-medium rounded-md",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "lg", loading, block, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.985] disabled:cursor-not-allowed",
        sizes[size],
        variants[variant],
        variant === "social" && size === "lg" && "h-[42px] rounded-xl",
        block && "w-full",
        className,
      )}
      {...props}
    >
      {loading ? <Spinner className="size-4" /> : null}
      {children}
    </button>
  );
});

/** A link that looks like a Button (navigation, not an action). */
export function ButtonLink({
  variant = "primary",
  size = "lg",
  block = true,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; block?: boolean }) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.985]",
        sizes[size],
        variants[variant],
        block && "w-full",
        className,
      )}
      {...props}
    />
  );
}
