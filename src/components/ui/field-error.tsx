import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

/** Error line under a field: 14px warning icon, gap 6, Inter 400 12/15 #DB332E. */
export function FieldError({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <p id={id} role="alert" className={cn("flex items-center gap-1.5 font-inter text-xs leading-[15px] text-danger", className)}>
      <TriangleAlert className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
      <span>{children}</span>
    </p>
  );
}
