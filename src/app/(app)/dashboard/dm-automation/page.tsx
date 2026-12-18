import type { Metadata } from "next";
import { requireCreator } from "@/lib/session";
import { DmForm } from "@/features/dashboard/dm-form";
import { loadDmSettings } from "@/features/dashboard/queries";
import { PageFrame, Panel } from "@/features/dashboard/ui";

export const metadata: Metadata = { title: "DM Automation" };

export default async function DmAutomationPage() {
  const { user, profile } = await requireCreator();
  const s = await loadDmSettings(user.id);
  const link = `creator.link/${profile.username}`;
  return (
    <PageFrame title="DM Automation" subtitle="Turn DMs asking for a call into bookings, automatically.">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <Panel>
          <DmForm
            bookingLink={link}
            initial={{
              enabled: s?.enabled ?? false,
              keyword: s?.keyword ?? "call",
              reply: s?.reply ?? `Hey! Thanks for reaching out. You can book a 1:1 call with me here 👇`,
            }}
          />
        </Panel>
        <Panel title="Preview">
          <div className="flex flex-col gap-2 text-sm leading-5">
            <p className="max-w-[85%] self-start rounded-[14px] rounded-bl-sm bg-[#f1f0ec] px-3.5 py-2 text-heading">
              Hi! Can we get on a {s?.keyword ?? "call"} about your routine?
            </p>
            <p className="max-w-[85%] self-end rounded-[14px] rounded-br-sm bg-ink px-3.5 py-2 text-white">
              {s?.reply ?? "Hey! Thanks for reaching out. You can book a 1:1 call with me here 👇"} {link}
            </p>
          </div>
        </Panel>
      </div>
    </PageFrame>
  );
}
