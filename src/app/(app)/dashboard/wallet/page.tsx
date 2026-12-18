import type { Metadata } from "next";
import { nowMs } from "@/lib/clock";
import { requireCreator } from "@/lib/session";
import { getTimezone } from "@/features/calls/queries";
import { inr } from "@/features/calls/format";
import { loadAllBookings } from "@/features/dashboard/queries";
import { shortDate, wallet } from "@/features/dashboard/money";
import { EmptyState, Metric, PageFrame, Panel } from "@/features/dashboard/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Wallet & Earnings" };

const KIND = {
  earning: { label: "Call completed", sign: "+", cls: "text-[#1a9e58]" },
  upcoming: { label: "Booked, pays after the call", sign: "", cls: "text-heading" },
  refund: { label: "Refunded to fan", sign: "−", cls: "text-muted" },
} as const;

export default async function WalletPage() {
  const { user } = await requireCreator();
  const tz = await getTimezone(user.id);
  const w = wallet(await loadAllBookings(user.id), nowMs());
  return (
    <PageFrame title="Wallet & Earnings" subtitle="Money from your calls. Fans pay when they book; you’re paid once the call is done.">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Metric label="Earned" value={inr(w.earned)} hint="Completed calls" />
        <Metric label="Coming in" value={inr(w.pending)} hint="Booked, not yet done" />
        <Metric label="Refunded" value={inr(w.refunded)} hint="Declined or cancelled" />
      </div>
      <Panel title="Transactions" className="mt-6">
        {w.txns.length ? (
          <ul className="divide-y divide-line">
            {w.txns.map((t) => (
              <li key={t.id + t.kind} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm leading-5 font-semibold text-ink">{t.name}</p>
                  <p className="truncate text-[13px] leading-5 text-muted">
                    {KIND[t.kind].label} · {t.detail} · {shortDate(t.at, tz)}
                  </p>
                </div>
                <span className={cn("shrink-0 text-sm font-semibold tabular-nums", KIND[t.kind].cls)}>
                  {KIND[t.kind].sign}
                  {inr(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No transactions yet">Earnings show up after your first call.</EmptyState>
        )}
      </Panel>
    </PageFrame>
  );
}
