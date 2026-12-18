import type { Metadata } from "next";
import { nowMs } from "@/lib/clock";
import { requireCreator } from "@/lib/session";
import { getTimezone } from "@/features/calls/queries";
import { DeletePostButton, PostComposer } from "@/features/dashboard/post-composer";
import { loadPosts } from "@/features/dashboard/queries";
import { shortDate } from "@/features/dashboard/money";
import { EmptyState, PageFrame, Panel } from "@/features/dashboard/ui";

export const metadata: Metadata = { title: "Scheduling Posts" };

export default async function SchedulingPage() {
  const { user } = await requireCreator();
  const tz = await getTimezone(user.id);
  const posts = await loadPosts(user.id);
  const now = nowMs();
  return (
    <PageFrame title="Scheduling Posts" subtitle="Write a post now and publish it to your page later.">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <Panel title="New post">
          <PostComposer />
        </Panel>
        <Panel title={`Scheduled (${posts.length})`}>
          {posts.length ? (
            <ul className="divide-y divide-line">
              {posts.map((p) => (
                <li key={p.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm leading-5 text-heading">{p.caption}</p>
                    <p className="mt-1 text-xs leading-4 text-muted">
                      {p.scheduledAt.getTime() < now ? "Published" : "Goes live"} {shortDate(p.scheduledAt.toISOString(), tz)} ·{" "}
                      {p.audience === "members" ? "Members only" : "Everyone"}
                    </p>
                  </div>
                  <DeletePostButton id={p.id} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nothing scheduled">Posts you schedule show up here.</EmptyState>
          )}
        </Panel>
      </div>
    </PageFrame>
  );
}
