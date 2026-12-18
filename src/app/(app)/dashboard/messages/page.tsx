import type { Metadata } from "next";
import { requireCreator } from "@/lib/session";
import { getTimezone } from "@/features/calls/queries";
import { LetterAvatar } from "@/features/calls/bits";
import { loadAllBookings } from "@/features/dashboard/queries";
import { shortDate } from "@/features/dashboard/money";
import { EmptyState, PageFrame, Panel, TextLink } from "@/features/dashboard/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Messages" };

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "Waiting for you", cls: "bg-amber-soft text-amber" },
  accepted: { label: "Booked", cls: "bg-[#e8f7ee] text-[#1a9e58]" },
  declined: { label: "Declined", cls: "bg-[#f1f0ec] text-body" },
  cancelled: { label: "Cancelled", cls: "bg-[#f1f0ec] text-body" },
  expired: { label: "Expired", cls: "bg-[#f1f0ec] text-body" },
};

export default async function MessagesPage() {
  const { user } = await requireCreator();
  const tz = await getTimezone(user.id);
  const notes = (await loadAllBookings(user.id)).filter((b) => b.message).reverse();
  return (
    <PageFrame title="Messages" subtitle="Notes fans and brands sent with their call requests.">
      <Panel>
        {notes.length ? (
          <ul className="divide-y divide-line">
            {notes.map((n) => (
              <li key={n.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                <LetterAvatar name={n.requesterName} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm leading-5 font-semibold text-ink">{n.requesterName}</p>
                    <span className="text-[13px] leading-5 text-muted">@{n.requesterHandle}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs leading-4 font-medium", STATUS[n.status]?.cls)}>
                      {STATUS[n.status]?.label}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[70ch] text-sm leading-6 text-heading">“{n.message}”</p>
                  <p className="mt-1 text-xs leading-4 text-muted">About the call on {shortDate(n.startsAt, tz)}</p>
                </div>
                {n.status === "pending" ? (
                  <div className="hidden shrink-0 sm:block">
                    <TextLink href={`/bookings?request=${n.id}`}>Respond</TextLink>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No messages yet">When someone books you with a note, it shows up here.</EmptyState>
        )}
      </Panel>
    </PageFrame>
  );
}
