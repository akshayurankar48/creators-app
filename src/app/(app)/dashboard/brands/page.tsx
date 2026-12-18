import type { Metadata } from "next";
import { nowMs } from "@/lib/clock";
import { requireCreator } from "@/lib/session";
import { getTimezone } from "@/features/calls/queries";
import { inr } from "@/features/calls/format";
import { LetterAvatar } from "@/features/calls/bits";
import { loadAllBookings } from "@/features/dashboard/queries";
import { shortDate } from "@/features/dashboard/money";
import { EmptyState, Metric, PageFrame, Panel, TextLink } from "@/features/dashboard/ui";

export const metadata: Metadata = { title: "Brands & Work" };

export default async function BrandsPage() {
  const { user } = await requireCreator();
  const tz = await getTimezone(user.id);
  const now = nowMs();
  const brands = (await loadAllBookings(user.id)).filter((b) => b.requesterKind === "brand");
  const open = brands.filter((b) => b.status === "pending" && new Date(b.startsAt).getTime() > now);
  const booked = brands.filter((b) => b.status === "accepted");
  const value = booked.reduce((t, b) => t + b.priceInr, 0);
  const rows = (list: typeof brands, empty: string) =>
    list.length ? (
      <ul className="divide-y divide-line">
        {list.map((b) => (
          <li key={b.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <LetterAvatar name={b.requesterName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm leading-5 font-semibold text-ink">{b.requesterName}</p>
              <p className="truncate text-[13px] leading-5 text-muted">
                {b.requesterNote ?? "Collab call"} · {shortDate(b.startsAt, tz)}
              </p>
            </div>
            <span className="shrink-0 text-sm font-medium text-heading tabular-nums">{inr(b.priceInr)}</span>
          </li>
        ))}
      </ul>
    ) : (
      <EmptyState title={empty} />
    );
  return (
    <PageFrame
      title="Brands & Work"
      subtitle="Collab requests and booked calls with brands."
      action={<TextLink href="/bookings">Respond in Bookings →</TextLink>}
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Metric label="Open requests" value={String(open.length)} />
        <Metric label="Booked collab calls" value={String(booked.length)} />
        <Metric label="Collab value" value={inr(value)} />
        <Metric label="Brands worked with" value={String(new Set(booked.map((b) => b.requesterName)).size)} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Open requests">{rows(open, "No open brand requests")}</Panel>
        <Panel title="Booked collab calls">{rows(booked.slice().reverse(), "No brand calls yet")}</Panel>
      </div>
    </PageFrame>
  );
}
