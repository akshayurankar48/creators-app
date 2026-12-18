import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, IndianRupee, Video } from "lucide-react";

/**
 * Landing page (Figma 1:1604, "Lo-Fi (Dummy)"). Layout, sizes and colours follow the frame;
 * the wireframe's dummy copy and grey image box are replaced with real product copy
 * (taken from the Bookings intro, C0) and a photo. Also rendered, blurred and inert,
 * behind every auth/onboarding card.
 */
const NAV = [
  { label: "How it works", href: "#how-it-works" },
  { label: "For creators", href: "/signin" },
  { label: "For brands", href: "/signin" },
  { label: "Pricing", href: "/signin" },
];

const STEPS = [
  { icon: CalendarDays, title: "Set your hours & prices", body: "Pick when people can book you and what each call costs, all on one page." },
  { icon: Check, title: "Approve every request", body: "Fans book video or voice calls, brands book collab calls. Nothing is booked until you say yes." },
  { icon: IndianRupee, title: "Get paid for your time", body: "Payment is held when they book and released after the call. Declines are refunded automatically." },
];

export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <span className="flex items-center gap-2">
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
          <rect width="32" height="32" rx="8" fill="#18171D" />
          <circle cx="16" cy="16" r="7" fill="none" stroke="#fff" strokeWidth="2.5" />
          <circle cx="16" cy="16" r="2.25" fill="#fff" />
        </svg>
        <span className="font-sans text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[#18171d]">Creators.app</span>
      </span>
    </span>
  );
}

/** Product moment over the photo: a request card like the one on C0. */
function RequestPreview() {
  return (
    <div
      aria-hidden
      className="absolute right-8 bottom-8 hidden w-[280px] rotate-[-2deg] rounded-[14px] border border-black/5 bg-white/95 p-3 font-sans shadow-[0_18px_40px_-12px_rgb(24_23_29/0.35)] backdrop-blur-sm sm:block sm:p-4"
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f1f0ec] text-sm font-semibold text-[#18171d]">P</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-5 font-semibold text-[#18171d]">Priya Sharma</p>
          <p className="flex items-center gap-1 text-xs leading-4 text-[#6c6c77]">
            <Video className="size-3" strokeWidth={1.75} /> Video · 30 min
          </p>
        </div>
        <p className="text-sm leading-5 font-semibold text-[#18171d]">₹1,500</p>
      </div>
      <p className="mt-2.5 flex items-center gap-1.5 text-xs leading-4 text-[#353241]">
        <CalendarDays className="size-3 text-[#6c6c77]" strokeWidth={1.75} /> Thu, Oct 8 · 4:00 – 4:30 PM
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <span className="grid h-8 place-items-center rounded-md border border-[#e2e0e6] text-xs font-semibold text-[#18171d]">Decline</span>
        <span className="grid h-8 place-items-center rounded-md bg-[#18171d] text-xs font-semibold text-white">Accept</span>
      </div>
    </div>
  );
}

export function LandingPage({ inert = false }: { inert?: boolean }) {
  const Action = inert ? "span" : Link;
  // The blurred backdrop copy must not expose a page heading (route announcer, screen readers).
  const Heading = inert ? "p" : "h1";
  // Only the real landing page owns the <main> landmark (the backdrop copy sits inside the auth <main>).
  const Section = inert ? "div" : "main";
  return (
    <div className="font-inter" {...(inert ? { inert: true, "aria-hidden": true } : {})}>
      <header className="sticky top-0 z-10 grid h-[65px] grid-cols-[1fr_auto] items-center gap-4 border-b border-black/[0.04] bg-[#f5f5f5]/95 px-4 backdrop-blur-sm sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Action href="/" className="w-fit rounded-sm" aria-label="Creators.app home">
          <Logo />
        </Action>
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <Action
              key={n.label}
              href={n.href}
              className="rounded-sm text-sm leading-[17px] text-[#737373] transition-colors duration-150 hover:text-[#1e1e1e]"
            >
              {n.label}
            </Action>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-4 sm:gap-6">
          <Action
            href="/signin"
            className="rounded-sm text-sm leading-[17px] text-[#000100] transition-colors duration-150 hover:text-[#4d4d4d]"
          >
            Sign In
          </Action>
          <Action
            href="/signin"
            className="rounded-sm bg-[#1e1e1e] px-4 py-2 text-sm leading-[17px] whitespace-nowrap text-white transition-colors duration-150 hover:bg-black"
          >
            Join as a Creator
          </Action>
        </div>
      </header>
      <Section className="flex flex-col items-center gap-5 bg-[#fafafa] px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
        <p className="text-xs leading-[15px] tracking-[0.1em] text-[#8c8c8c]">BOOKINGS · 1:1 CALLS</p>
        <Heading className="max-w-[760px] text-center text-[34px] leading-[42px] font-bold text-balance text-[#333] sm:text-5xl sm:leading-[58px]">
          Get paid for your time, and let brands come to you
        </Heading>
        <p className="max-w-[560px] text-center text-base leading-[22px] text-pretty text-[#737373] sm:text-lg">
          Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices,
          and approve every request.
        </p>
        <div className="flex gap-3">
          <Action href="/signin" className="rounded-sm bg-[#4d4d4d] px-6 py-3 text-sm leading-[17px] text-white transition-colors hover:bg-[#3a3a3a]">
            Get Started
          </Action>
          <Action
            href="#how-it-works"
            className="rounded-sm border border-[#b3b3b3] px-6 py-3 text-sm leading-[17px] text-[#4d4d4d] transition-colors hover:bg-white"
          >
            Learn More
          </Action>
        </div>
        <div className="relative aspect-[1000/460] w-full max-w-[1000px] overflow-hidden bg-[#d9d9d9]">
          <Image
            src="/images/landing/creator-filming.jpg"
            alt="A creator sitting on her bedroom floor, talking to her camera on a tripod"
            fill
            priority={!inert}
            sizes="(min-width: 1048px) 1000px, 100vw"
            className="object-cover object-[50%_35%]"
          />
          <RequestPreview />
        </div>
        {inert ? null : (
          <section id="how-it-works" aria-labelledby="how-title" className="mt-14 w-full max-w-[1000px] scroll-mt-24">
            <h2 id="how-title" className="text-center text-xs leading-[15px] tracking-[0.1em] text-[#8c8c8c]">
              HOW IT WORKS
            </h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-[12px] border border-[#e6e6e6] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-[#1e1e1e] text-white">
                      <s.icon className="size-4" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="text-xs text-[#8c8c8c] tabular-nums">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-base leading-6 font-semibold text-[#333]">{s.title}</h3>
                  <p className="mt-1 text-sm leading-[22px] text-[#737373]">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </Section>
    </div>
  );
}
