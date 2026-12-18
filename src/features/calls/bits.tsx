import { Phone, Video } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { initial, type CallKind } from "./format";

/** Letter avatar (C23 onwards use letters, not photos). */
export function LetterAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-[12px] leading-none font-semibold text-heading",
        className,
      )}
    >
      {initial(name)}
    </span>
  );
}

export function CallTypeIcon({ type, className }: { type: CallKind; className?: string }) {
  const Icon = type === "video" ? Video : Phone;
  return <Icon className={cn("size-3 shrink-0", className)} strokeWidth={1.5} aria-hidden />;
}

export const callLabel = (type: CallKind) => (type === "video" ? "Video" : "Voice");

/** "NEEDS YOUR RESPONSE  2" section label with count badge. */
export function SectionLabel({ children, count, id }: { children: ReactNode; count: number; id?: string }) {
  return (
    <h2 id={id} className="flex items-center gap-2 text-xs leading-[18px] font-medium tracking-[0.04em] text-body uppercase">
      {children}
      <span className="grid h-[18px] min-w-[22px] place-items-center rounded-full bg-[#f5f6f9] px-1.5 text-[11px] font-semibold tracking-normal text-heading">
        {count}
      </span>
    </h2>
  );
}

/** Small pill: amber "Respond in 22h", grey conflict note, etc. */
export function Chip({ children, tone = "grey", className }: { children: ReactNode; tone?: "grey" | "amber" | "green" | "red"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-full px-2.5 text-[11px] leading-none font-medium whitespace-nowrap",
        tone === "grey" && "bg-[#f5f6f9] text-heading",
        tone === "amber" && "bg-amber-soft text-amber",
        tone === "green" && "bg-[#e8f7ee] text-[#1a9e58]",
        tone === "red" && "bg-danger-soft text-danger",
        className,
      )}
    >
      {children}
    </span>
  );
}
