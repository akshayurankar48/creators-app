"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BadgeCheck, ChevronDown, ChevronRight, Pin, Send } from "lucide-react";
import { cn } from "@/lib/cn";

/** Natural width of the browser mock in the 3g frame; it scales down to fit smaller screens. */
const MOCK_W = 800;
const MOCK_H = 763;

/**
 * 3g website preview: a browser mock showing the creator's page (design sample content).
 * `accent` and `fontClass` restyle it live from the "Make it yours" panel.
 */
const HIGHLIGHTS = [
  ["Yoga", "/images/site/studio-warrior.jpg"],
  ["Recipes", "/images/site/hl-recipes.jpg"],
  ["Studio", "/images/site/studio-sunlit.jpg"],
  ["Q&A", "/images/site/hl-qa.jpg"],
  ["Travel", "/images/site/market-stall.jpg"],
  ["Tips", "/images/site/hl-tips.jpg"],
] as const;

export function SitePreview({ username, accent, fontClass }: { username: string; accent: string; fontClass: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / MOCK_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={outer} className="w-full" style={{ height: MOCK_H * scale }}>
      <div
        className="origin-top-left"
        style={{ width: MOCK_W, height: MOCK_H, transform: scale === 1 ? undefined : `scale(${scale})` }}
        aria-label={`Preview of creators.app/${username}`}
        role="img"
      >
        <BrowserMock username={username} accent={accent} fontClass={fontClass} />
      </div>
    </div>
  );
}

function BrowserMock({ username, accent, fontClass }: { username: string; accent: string; fontClass: string }) {
  const accentStyle = { "--accent": accent } as CSSProperties;
  return (
    <div
      aria-hidden
      style={accentStyle}
      className="relative size-full overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_4px_16px_rgb(0_0_0_/_0.06)]"
    >
      {/* Chrome bar */}
      <div className="flex h-[43px] items-center gap-[8px] bg-sand pl-[15px]">
        <span className="size-[8px] rounded-full bg-[#D1D1D1]" />
        <span className="size-[8px] rounded-full bg-[#D1D1D1]" />
        <span className="size-[8px] rounded-full bg-[#D1D1D1]" />
        <span className="ml-0 flex h-[25px] items-center rounded-full bg-white px-[12px] font-inter text-[12px] leading-none text-[#353241]">
          creators.app/{username}
        </span>
      </div>

      <div className={cn("relative h-[719px] text-[#353241] transition-[font-family]", fontClass)}>
        {/* Scrollbar */}
        <div className="absolute top-0 right-0 bottom-0 w-[8px] bg-[#D9D9D9]">
          <div className="mx-auto mt-[5px] h-[51px] w-[7px] translate-x-[0.5px] rounded-full bg-[#8A8A94]" />
        </div>

        {/* Site nav */}
        <div className="flex h-[40px] items-center border-b border-[#F0EFF2] pr-[30px] pl-[21px]">
          <span className="relative text-[9px] leading-none font-semibold">
            Home
            <span className="absolute -bottom-[6px] left-0 h-[2px] w-full rounded-full bg-[#9A98A0]" />
          </span>
          <span className="ml-[18px] text-[9px] leading-none font-medium text-[#5F5F69]">Exclusive</span>
          <span className="ml-auto pt-[6px] text-[9.5px] leading-none font-medium">Log In</span>
          <span
            className="ml-[13px] mt-[3px] flex h-[27px] w-[45px] items-center justify-center rounded-[4px] text-[10px] font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            Join
          </span>
          <span className="ml-[8px] grid size-[20px] place-items-center rounded-full bg-[#FAFAF8]">
            <Send className="size-[9px] text-[#353241]" strokeWidth={1.5} />
          </span>
        </div>

        <div className="flex gap-[12px] pt-[27px] pl-[44px]">
          {/* Profile column */}
          <div className="flex w-[211px] flex-col gap-[14px]">
            <div className="relative h-[342px] overflow-hidden rounded-[12px] bg-sand">
              <Image src="/website-preview/maya-cover.png" alt="" width={211} height={219} className="h-[219px] w-[211px]" priority />
              <div
                className="absolute top-[191px] left-[76px] size-[60px] rounded-full border-2 bg-white p-0"
                style={{ borderColor: "var(--accent)" }}
              >
                <Image src="/website-preview/maya-avatar.png" alt="" width={56} height={56} className="size-[56px] rounded-full" />
              </div>
              <div className="mt-[35px] flex items-center justify-center gap-[3px]">
                <span className="text-[12px] leading-[15px] font-semibold">Maya Chen</span>
                <BadgeCheck className="size-[10px] text-[#686571]" strokeWidth={1.5} />
              </div>
              <p className="mx-auto mt-[9px] w-[186px] text-center text-[7.7px] leading-[10px] text-[#686871]">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that
                feels good, one mindful step at a time{" "}
                <span className="font-semibold" style={{ color: "var(--accent)" }}>
                  see more
                </span>
              </p>
              <div className="mt-[7px] flex gap-[6px] px-[12px]">
                <span
                  className="flex h-[27px] flex-1 items-center justify-center rounded-[3px] text-[8.5px] font-medium text-white"
                  style={{ background: "var(--accent)" }}
                >
                  Send Enquiry
                </span>
                <span className="flex h-[27px] flex-1 items-center justify-center gap-[4px] rounded-[3px] border border-[#ECEBEF] bg-white text-[8.5px] font-medium">
                  Connect
                  <ChevronDown className="size-[8px]" strokeWidth={1.5} />
                </span>
              </div>
            </div>
            <div className="h-[80px] overflow-hidden rounded-[12px] bg-sand px-[6px] pt-[9px]">
              <p className="text-[10px] leading-[13px] font-semibold">Highlights</p>
              <div className="mt-[9px] flex gap-[4.5px]">
                {HIGHLIGHTS.map(([h, src]) => (
                  <div key={h} className="flex w-[33px] shrink-0 flex-col items-center gap-[5px]">
                    <span className="relative size-[33px] overflow-hidden rounded-[8px] bg-[#ebebeb]">
                      <Image src={src} alt="" fill sizes="66px" className="object-cover" />
                    </span>
                    <span className="text-[6px] leading-none text-[#7A7A82]">{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Posts column */}
          <div className="w-[303px]">
            <div className="flex gap-[5px]">
              <Chip dark>All</Chip>
              <Chip>Members Only</Chip>
              <Chip>Public</Chip>
            </div>
            <p className="mt-[9px] text-[8.5px] leading-[10px] font-semibold">Recent</p>
            <p className="mt-[10px] flex items-center gap-[2px] text-[7px] leading-[9px] text-[#686570]">
              <Pin className="size-[8px] rotate-45" strokeWidth={1.5} />
              Pinned <span className="ml-[3px] text-[#919199]">1h ago</span>
            </p>
            <div className="mt-[7px] grid h-[187px] grid-cols-[175px_62px_61px] grid-rows-2 gap-[2.5px] overflow-hidden rounded-[10px]">
              <Tile src="/images/site/market-basket.jpg" alt="Basket of fresh vegetables" className="row-span-2" sizes="350px" />
              <Tile src="/images/site/market-stall.jpg" alt="Market stall" />
              <Tile src="/images/site/market-tomatoes.jpg" alt="Picking tomatoes" />
              <Tile src="/images/site/market-greens.jpg" alt="Basket of greens" />
              <div className="relative grid place-items-center overflow-hidden text-[13px] font-medium text-white">
                <Image src="/images/site/hl-tips.jpg" alt="" fill sizes="124px" className="object-cover" />
                <span className="absolute inset-0 bg-[#18171d]/55" />
                <span className="relative">+3</span>
              </div>
            </div>
            <p className="mt-[8px] text-[9px] leading-[11px]">Sunday market haul + what&apos;s in my studio bag this week</p>
            <Divider className="mt-[13px]" />
            <p className="mt-[9px] text-[6.5px] leading-[9px] text-[#919199]">2h ago</p>
            <p className="mt-[6px] text-[9px] leading-[11px]">
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like your
              students&apos; bodies, rest is a practice not a reward, and the...
            </p>
            <p className="mt-[3px] text-[6.5px] leading-[9px] font-semibold text-[#18171D]">see more</p>
            <Divider className="mt-[11px]" />
            <p className="mt-[9px] text-[6.5px] leading-[9px] text-[#7F7F88]">5h ago</p>
            <div className="mt-[5px] grid h-[187px] grid-cols-[175px_1fr] grid-rows-2 gap-[2.5px] overflow-hidden rounded-[10px]">
              <Tile src="/images/site/studio-sunlit.jpg" alt="Sunlit yoga studio" className="row-span-2" sizes="350px" />
              <Tile src="/images/site/studio-warrior.jpg" alt="Warrior pose class" />
              <Tile src="/images/site/studio-class.jpg" alt="Group class" />
            </div>
            <p className="mt-[9px] text-[9px] leading-[11px]">Studio shoot</p>
            <Divider className="mt-[12px]" />
            <p className="mt-[9px] text-[6.5px] leading-[9px] text-[#888890]">18h ago</p>
          </div>

          {/* Event + subscriptions column */}
          <div className="w-[165px]">
            <div
              className="relative h-[154px] overflow-hidden rounded-[12px] px-[11px] pt-[11px] text-white"
              style={{ background: "linear-gradient(140deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 45%, #1E182E) 45%, #1E182E 85%)" }}
            >
              <span className="absolute -top-[46px] -right-[46px] size-[124px] rounded-full bg-white/[0.08]" />
              <span className="relative inline-flex h-[13px] items-center gap-[3px] rounded-[3px] bg-white/20 px-[5px] text-[6px] font-semibold tracking-[0.02em]">
                <span className="size-[3px] rounded-full bg-[#FF5A5A]" />
                UPCOMING EVENT
              </span>
              <p className="relative mt-[49px] text-[11px] leading-[14px] font-semibold">
                Live Q&amp;A: Building a<br />
                Slow Morning Routine
              </p>
              <p className="relative mt-[8px] text-[7px] leading-[9px] text-white/70">Sunday, Jun 24 · 7:00 PM</p>
              <span className="absolute top-[125px] left-[11px] flex h-[17px] items-center rounded-[4px] bg-white px-[11px] text-[6.5px] font-semibold text-[#353241]">
                Set Reminder
              </span>
            </div>
            <div className="mt-[4px] flex justify-center gap-[2px]">
              <span className="h-[3px] w-[8px] rounded-full bg-[#353241]" />
              <span className="size-[3px] rounded-full bg-[#D9D9D9]" />
              <span className="size-[3px] rounded-full bg-[#D9D9D9]" />
            </div>
            <div className="mt-[14px] flex items-center justify-between">
              <span className="text-[9.5px] leading-[11px] font-semibold">Subscriptions</span>
              <span className="flex items-center text-[7px] font-semibold text-[#18171D]">
                View all
                <ChevronRight className="size-[6px]" strokeWidth={2} />
              </span>
            </div>
            <Plan className="mt-[8px]" name="Community" price="₹199" note="Community posts & Lives" />
            <Plan className="mt-[6px]" noteGap={3} name="Inner Circle" price="₹599" note="Everything + 1:1 access" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-[21px] items-center rounded-full px-[9.5px] text-[7.5px] font-medium",
        dark ? "bg-[#353241] text-white" : "border border-[#ECEBEF] bg-white text-[#353241]",
      )}
    >
      {children}
    </span>
  );
}

function Tile({ src, alt, className, sizes = "250px" }: { src: string; alt: string; className?: string; sizes?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-[#D0CECB]", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px bg-[#F0EFF2]", className)} />;
}

function Plan({
  name,
  price,
  note,
  noteGap = 6,
  className,
}: {
  name: string;
  price: string;
  note: string;
  noteGap?: number;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[9px] border border-[#ECEBEF] bg-sand px-[11px] pt-[11.5px] pb-[12px]", className)}>
      <p className="text-[8.5px] leading-[10px] font-semibold">{name}</p>
      <p className="mt-[4px] flex items-baseline gap-[3px]">
        <span className="text-[13.5px] leading-[15px] font-semibold">{price}</span>
        <span className="text-[6.5px] text-[#7A7A82]">/mo</span>
      </p>
      <p className="text-[7px] leading-[8px] text-[#7A7A82]" style={{ marginTop: noteGap }}>
        {note}
      </p>
      <span
        className="mt-[5px] flex h-[27px] items-center justify-center rounded-[3px] text-[9px] font-semibold text-white"
        style={{ background: "var(--accent)" }}
      >
        Subscribe
      </span>
    </div>
  );
}
