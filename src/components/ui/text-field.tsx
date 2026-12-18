import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  trailing?: ReactNode;
  inputClassName?: string;
}

/** Figma "Textfield": 56px tall, r8, 1px #E2E0E6 (1.5px #DB332E when invalid), 16px side padding. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { invalid, trailing, className, inputClassName, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "flex h-14 w-full items-center gap-3 rounded-md border border-line bg-white px-4 transition-[border-color,box-shadow] duration-150",
        "focus-within:border-heading focus-within:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]",
        invalid && "border-[1.5px] border-danger focus-within:border-danger focus-within:shadow-[0_0_0_3px_rgb(219_51_46_/_0.1)]",
        className,
      )}
    >
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-base leading-6 text-heading outline-none placeholder:text-muted",
          inputClassName,
        )}
        {...props}
      />
      {trailing}
    </div>
  );
});
