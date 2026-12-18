import type { Metadata } from "next";
import { nowMs } from "@/lib/clock";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TZDate } from "@date-fns/tz";
import { requireCreator } from "@/lib/session";
import { applyDemoNow, parseDemoNow } from "@/features/calls/demo";
import { getTimezone } from "@/features/calls/queries";
import { callLabel, LetterAvatar } from "@/features/calls/bits";
import { inr, pendingRequests, respondIn, upcomingCalls } from "@/features/calls/format";
import { loadAllBookings } from "@/features/dashboard/queries";
import { shortDate, wallet } from "@/features/dashboard/money";
import { EmptyState, Metric, PageFrame, Panel, TextLink } from "@/features/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Home" };

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function HomePage({ searchParams }: PageProps<"/dashboard">) {
  const { user, profile } = await requireCreator();
  const demo = parseDemoNow((await searchParams).demoNow);
  if (demo) {
    await applyDemoNow(user.id, demo);
    redirect("/dashboard");
  }
  const tz = await getTimezone(user.id);
  const now = nowMs();
  const all = await loadAllBookings(user.id);
  const requests = pendingRequests(all, now);
  const upcoming = upcomingCalls(all, now);
  const money = wallet(all, now);

  return (
    <PageFrame
      title={`${greeting(new TZDate(now, tz).getHours())}, ${profile.firstName}`}
      subtitle="Here’s what’s happening with your page today."
      action={<ButtonLink href="/bookings" size="md" block={false}>Open Bookings</ButtonLink>}
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Metric label="Requests waiting" value={String(requests.length)} hint="Answer within 48h" />
        <Metric label="Upcoming calls" value={String(upcoming.length)} hint={upcoming[0] ? `Next ${shortDate(upcoming[0].startsAt, tz)}` : "Nothing booked yet"} />
        <Metric label="Earned" value={inr(money.earned)} hint="From completed calls" />
        <Metric label="Coming in" value={inr(money.pending)} hint="From booked calls" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Needs your response" action={<TextLink href="/bookings">View all</TextLink>}>
          {requests.length ? (
            <ul className="divide-y divide-line">
              {requests.slice(0, 4).map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <LetterAvatar name={r.requesterName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-5 font-semibold text-ink">{r.requesterName}</p>
                    <p className="truncate text-[13px] leading-5 text-muted">
                      {callLabel(r.callType)} · {r.durationMin} min · {inr(r.priceInr)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-soft px-2.5 py-0.5 text-xs leading-5 font-medium text-amber">
                    {respondIn(r.respondBy, now)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="You’re all caught up">New call requests show up here.</EmptyState>
          )}
        </Panel>
        <Panel title="Upcoming calls" action={<TextLink href="/bookings">Manage</TextLink>}>
          {upcoming.length ? (
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 4).map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <LetterAvatar name={c.requesterName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-5 font-semibold text-ink">{c.requesterName}</p>
                    <p className="truncate text-[13px] leading-5 text-muted">{shortDate(c.startsAt, tz)}</p>
                  </div>
                  <span className="shrink-0 text-sm font-medium text-heading tabular-nums">{inr(c.priceInr)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No calls booked yet">
              <Link href="/bookings/availability" className="underline">Set your hours</Link> so fans can book you.
            </EmptyState>
          )}
        </Panel>
      </div>
    </PageFrame>
  );
}
