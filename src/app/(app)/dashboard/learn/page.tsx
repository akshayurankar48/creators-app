import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireCreator } from "@/lib/session";
import { PageFrame } from "@/features/dashboard/ui";

export const metadata: Metadata = { title: "Learn & Earn" };

const GUIDES = [
  { title: "Set hours people can actually book", body: "Open two or three short blocks a day instead of one long one. Calls fill faster.", href: "/bookings/availability", cta: "Open availability" },
  { title: "Price your calls", body: "Start your 30-minute call at about the price of a month of your membership.", href: "/bookings/pricing", cta: "Open pricing" },
  { title: "Answer requests within a day", body: "Requests expire after 48 hours. Quick answers keep fans coming back.", href: "/bookings", cta: "Open bookings" },
  { title: "Share one link everywhere", body: "Put your booking link in your bio, stories and media kit, and auto-reply to DMs with it.", href: "/dashboard/dm-automation", cta: "Set up auto-reply" },
];

export default async function LearnPage() {
  await requireCreator();
  return (
    <PageFrame title="Learn & Earn" subtitle="Short guides to get more out of 1:1 calls.">
      <ol className="grid gap-4 md:grid-cols-2">
        {GUIDES.map((g, i) => (
          <li key={g.title} className="flex flex-col rounded-[14px] border border-line bg-white p-5">
            <span className="text-xs leading-4 font-medium text-muted tabular-nums">0{i + 1}</span>
            <h2 className="mt-2 text-[15px] leading-5 font-semibold text-ink">{g.title}</h2>
            <p className="mt-1.5 max-w-[60ch] flex-1 text-sm leading-6 text-body">{g.body}</p>
            <Link href={g.href} className="mt-4 inline-flex items-center gap-1 self-start text-sm leading-5 font-medium text-heading hover:text-ink hover:underline">
              {g.cta}
              <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </PageFrame>
  );
}
