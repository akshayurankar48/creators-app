import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Page frame for dashboard sections: same paddings and header type as Bookings (C1). */
export function PageFrame({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="px-4 pt-6 pb-20 sm:px-8 lg:pt-[33px] lg:pr-10 lg:pl-[34px]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl leading-8 font-semibold text-ink">{title}</h1>
          <p className="mt-1 max-w-[62ch] text-sm leading-5 text-body">{subtitle}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className="mt-7">{children}</div>
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-[14px] border border-line bg-white p-5", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[15px] leading-5 font-semibold text-ink">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Small numeric tile, same anatomy as the Bookings stat cards. */
export function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-[10px] border border-[#ededed] bg-white p-2.5 pb-4">
      <div className="rounded-[6px] bg-[#f5f5f5] px-2 pt-2 pb-3">
        <p className="text-[13px] leading-[17px] text-[#757575] sm:text-sm">{label}</p>
        <p className="mt-1 text-xl leading-6 font-semibold text-black tabular-nums">{value}</p>
      </div>
      {hint ? <p className="mt-3 px-1 text-[13px] leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm leading-5 font-medium text-heading hover:text-ink hover:underline">
      {children}
    </Link>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[12px] border border-dashed border-line px-5 py-8 text-center">
      <p className="text-sm leading-5 font-medium text-heading">{title}</p>
      {children ? <div className="mt-1 text-[13px] leading-5 text-muted">{children}</div> : null}
    </div>
  );
}

/** Vertical bar chart (plain CSS). Values label each bar; the tallest bar fills the plot. */
export function BarChart({
  data,
  format = (v) => String(v),
  label,
}: {
  data: { label: string; value: number }[];
  format?: (v: number) => string;
  label: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure aria-label={label}>
      <div className="flex h-44 items-end gap-2 border-b border-line sm:gap-3">
        {data.map((d) => (
          <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[11px] leading-4 font-medium text-heading tabular-nums">{format(d.value)}</span>
            <div
              className="w-full max-w-10 rounded-t-[6px] bg-ink transition-[height] duration-300"
              style={{ height: `${Math.max(d.value ? 4 : 0, (d.value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {data.map((d) => (
          <span key={d.label} className="min-w-0 flex-1 truncate text-center text-[11px] leading-4 text-muted">
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th>{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
