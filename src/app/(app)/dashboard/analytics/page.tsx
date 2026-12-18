import type { Metadata } from "next";
import { requireCreator } from "@/lib/session";
import { getTimezone } from "@/features/calls/queries";
import { inr } from "@/features/calls/format";
import { loadAllBookings } from "@/features/dashboard/queries";
import { callsByWeekday, revenueSplit } from "@/features/dashboard/money";
import { BarChart, Metric, PageFrame, Panel } from "@/features/dashboard/ui";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const { user } = await requireCreator();
  const tz = await getTimezone(user.id);
  const all = await loadAllBookings(user.id);
  const booked = all.filter((c) => c.status === "accepted");
  const decided = all.filter((c) => c.status !== "pending");
  const rate = decided.length ? Math.round((booked.length / decided.length) * 100) : 0;
  const avg = booked.length ? Math.round(booked.reduce((t, c) => t + c.priceInr, 0) / booked.length) : 0;
  const split = revenueSplit(all);
  return (
    <PageFrame title="Analytics" subtitle="How your 1:1 calls are doing, from your bookings.">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Metric label="Calls booked" value={String(booked.length)} />
        <Metric label="Requests received" value={String(all.length)} />
        <Metric label="Accept rate" value={`${rate}%`} />
        <Metric label="Average call value" value={inr(avg)} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel title="Booked calls by weekday" className="lg:col-span-3">
          <BarChart label="Booked calls by weekday" data={callsByWeekday(all, tz)} />
        </Panel>
        <Panel title="Revenue by call type" className="lg:col-span-1">
          <BarChart label="Revenue by call type" data={split.byType} format={inr} />
        </Panel>
        <Panel title="Revenue from fans and brands" className="lg:col-span-2">
          <BarChart label="Revenue from fans and brands" data={split.byKind} format={inr} />
        </Panel>
      </div>
    </PageFrame>
  );
}
