import Link from "next/link";
import { ArrowUpRight, CalendarDays, Handshake } from "lucide-react";
import { cn } from "@/lib/cn";

/** Decorative rings behind the sample request card. */
function Rings() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-[-190px] hidden h-[560px] w-[560px] -translate-y-1/2 md:block"
      viewBox="0 0 560 560"
      fill="none"
    >
      {[95, 150, 195, 250].map((r) => (
        <circle key={r} cx="280" cy="280" r={r} stroke="#2e2d34" strokeWidth="1" />
      ))}
    </svg>
  );
}

/** Static illustration (copy verbatim from C0). */
function SampleRequest() {
  return (
    <div aria-hidden className="relative hidden w-[280px] shrink-0 md:block">
      <div className="w-[262px] rotate-[3deg] rounded-[14px] bg-white p-[18px] pt-4 shadow-[0_12px_32px_rgb(0_0_0/0.3)]">
        <div className="flex items-start gap-2.5">
          <span className="grid size-5 place-items-center rounded-full bg-[#f5f6f9] text-[10px] font-semibold text-heading">P</span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-4 font-semibold text-ink">Priya Sharma</p>
            <p className="mt-0.5 text-[11px] leading-[14px] whitespace-nowrap text-body">Video · 30 min · Thu 4:00 PM</p>
          </div>
          <p className="mt-3 text-[13px] leading-4 font-semibold text-ink">₹1,500</p>
        </div>
        <div className="mt-2.5 flex gap-2">
          <span className="grid h-[34px] flex-1 place-items-center rounded-[8px] border border-line text-[13px] font-semibold text-ink">
            Decline
          </span>
          <span className="grid h-[34px] flex-1 place-items-center rounded-[8px] bg-ink text-[13px] font-semibold text-white">
            Accept
          </span>
        </div>
      </div>
      <span className="absolute top-[140px] left-[115px] inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-[11px] font-medium text-ink">
        <Handshake className="size-3" strokeWidth={1.5} />
        Nike wants a collab call
      </span>
    </div>
  );
}

const steps = [
  {
    n: 1,
    title: "Set your hours & prices",
    body: "Pick when people can book you and what each call costs — all on one page.",
    optional: false,
  },
  {
    n: 2,
    title: "Let AI take brand calls",
    body: "Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.",
    optional: true,
  },
];

/** C0: Bookings before the creator has set availability. */
export function BookingsIntro({ done }: { done: boolean[] }) {
  const doneCount = done.filter(Boolean).length;
  return (
    <div className="px-4 pt-6 pb-16 sm:px-8 lg:pt-10 lg:pr-10 lg:pl-10">
      <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
      <p className="mt-[3px] text-sm leading-5 text-body">Get booked for 1:1 calls by fans and brands.</p>

      <section className="relative mt-[19px] flex items-center justify-between gap-8 overflow-hidden rounded-[24px] bg-ink px-6 py-10 text-white sm:px-14 sm:pt-[54px] sm:pb-[54px]">
        <Rings />
        <div className="relative max-w-[540px]">
          <p className="text-xs leading-4 font-medium tracking-[0.2em] text-white/70 uppercase">Bookings · 1:1 calls</p>
          <h2 className="mt-[18px] text-[30px] leading-[1.25] font-semibold tracking-[-0.01em] sm:text-[38px] sm:leading-[46px]">
            Get paid for your time,
            <br className="hidden sm:block" /> and let brands come to you
          </h2>
          <p className="mt-[18px] text-base leading-[25px] text-white/80">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices
            — and approve every request.
          </p>
          <Link
            href="/bookings/availability"
            className="mt-[18px] inline-flex h-12 items-center gap-2.5 rounded-[10px] bg-white px-[22px] text-base leading-6 font-semibold text-ink transition-colors duration-150 hover:bg-white/90"
          >
            Set up bookings
            <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
          </Link>
          <p className="mt-[19px] text-[13px] leading-4 text-white/60">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>
        <div className="relative mr-[43px] hidden lg:block">
          <SampleRequest />
        </div>
      </section>

      <section aria-labelledby="get-started" className="mt-5 rounded-[16px] border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-7 py-[18px]">
          {/* Source frame reads "2 STEPS + 2 s OPTIONAL" (typo); corrected to match the two steps shown. */}
          <h2 id="get-started" className="text-xs leading-4 font-medium tracking-[0.2em] text-heading uppercase">
            Get started · 2 steps · 1 optional
          </h2>
          <div className="flex items-center gap-2.5">
            <span className="flex gap-1" aria-hidden>
              {done.map((d, i) => (
                <span key={i} className={cn("h-[3px] w-7 rounded-full", d ? "bg-ink" : "bg-line")} />
              ))}
            </span>
            <span className="text-xs leading-4 text-heading">
              {doneCount} of {done.length} done
            </span>
          </div>
        </div>
        <ol className="grid md:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="border-line px-7 pt-6 pb-8 not-first:border-t md:not-first:border-t-0 md:not-first:border-l">
              <span className="grid size-[30px] place-items-center rounded-[8px] bg-[#f5f6f9] text-xs font-semibold text-heading">
                {s.n}
              </span>
              <h3 className="mt-3.5 flex flex-wrap items-center gap-2.5 text-lg leading-6 font-semibold text-ink">
                {s.title}
                {s.optional ? (
                  <span className="inline-flex h-[22px] items-center rounded-full bg-[#f5f6f9] px-2.5 text-[11px] font-medium text-heading">
                    Optional
                  </span>
                ) : null}
              </h3>
              <p className="mt-2 text-sm leading-[21px] text-body">{s.body}</p>
              {s.n === 1 ? (
                <Link
                  href="/bookings/availability"
                  className="mt-4 inline-flex h-[33px] items-center gap-2 rounded-[8px] bg-ink px-3.5 text-[13px] leading-4 font-semibold text-white transition-colors duration-150 hover:bg-[#2b2a31]"
                >
                  <CalendarDays className="size-3.5" strokeWidth={1.75} aria-hidden />
                  Set hours &amp; prices
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
