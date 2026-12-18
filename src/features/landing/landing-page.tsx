import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * "Landing Page — Lo-Fi (Dummy)" (Figma 1:1604). Values from design/summary/landing.txt.
 * Also rendered, blurred and inert, behind every auth/onboarding card.
 */
export function LandingPage({ inert = false }: { inert?: boolean }) {
  const Action = inert ? "span" : Link;
  // The blurred backdrop copy must not expose a page heading (route announcer, screen readers).
  const Heading = inert ? "p" : "h1";
  // Only the real landing page owns the <main> landmark (the backdrop copy sits inside the auth <main>).
  const Section = inert ? "div" : "main";
  return (
    <div className="font-inter" {...(inert ? { inert: true, "aria-hidden": true } : {})}>
      <header className="sticky top-0 z-10 grid h-[65px] grid-cols-[1fr_auto] items-center gap-4 border-b border-black/[0.04] bg-[#f5f5f5]/95 px-4 backdrop-blur-sm sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Action href="/" className="w-fit rounded-sm" aria-label="Home">
          <span className="block h-6 w-[110px] bg-[#bfbfbf]" />
        </Action>
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((n) => (
            <Action
              key={n}
              href="/"
              className="rounded-sm text-sm leading-[17px] text-[#737373] transition-colors duration-150 hover:text-[#1e1e1e]"
            >
              {n}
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
        <p className="text-xs leading-[15px] tracking-[0.1em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <Heading className="max-w-[760px] text-center text-[34px] leading-[42px] font-bold text-[#333] sm:text-5xl sm:leading-[58px]">
          Lo-Fi Dummy Headline Goes Here
        </Heading>
        <p className="max-w-[560px] text-center text-base leading-[22px] text-[#737373] sm:text-lg">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content
          is finalized.
        </p>
        <div className="flex gap-3 bg-white">
          <Action href="/signin" className="rounded-sm bg-[#4d4d4d] px-6 py-3 text-sm leading-[17px] text-white hover:bg-[#3a3a3a]">
            Get Started
          </Action>
          <Action
            href="/signin"
            className="rounded-sm border border-[#b3b3b3] px-6 py-3 text-sm leading-[17px] text-[#4d4d4d] hover:bg-white"
          >
            Learn More
          </Action>
        </div>
        <div
          className={cn(
            "grid aspect-[1000/460] w-full max-w-[1000px] place-items-center bg-[#d9d9d9]",
            "mt-0", // CTA row → image gap is the column gap (20px)
          )}
        >
          <span className="text-sm leading-[17px] text-[#8c8c8c]">IMAGE PLACEHOLDER</span>
        </div>
      </Section>
    </div>
  );
}
