"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Handshake,
  House,
  Images,
  Menu,
  MessageCircleMore,
  Wallet,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

type NavItem = { label: string; href: string; icon: LucideIcon; badge?: number };
const sections: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { label: "Home", href: "/dashboard", icon: House },
      { label: "Bookings", href: "/bookings", icon: CalendarDays },
      { label: "Messages", href: "/dashboard/messages", icon: MessageCircleMore },
      { label: "Analytics", href: "/dashboard/analytics", icon: ChartNoAxesColumn },
    ],
  },
  {
    title: "Main",
    items: [
      { label: "Brands & Work", href: "/dashboard/brands", icon: Handshake, badge: 3 },
      { label: "DM Automation", href: "/dashboard/dm-automation", icon: Zap },
      { label: "Scheduling Posts", href: "/dashboard/scheduling", icon: Images },
    ],
  },
  {
    title: "More",
    items: [
      { label: "Wallet & Earnings", href: "/dashboard/wallet", icon: Wallet },
      { label: "Learn & Earn", href: "/dashboard/learn", icon: BookOpen },
    ],
  },
];

export type ShellUser = { name: string; email: string; username: string; initials: string };

function Initials({ text, className }: { text: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-[13px] font-medium text-white",
        className,
      )}
    >
      {text}
    </span>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col">
      {sections.map((section) => (
        <div key={section.title} className="mt-[22px] first:mt-0">
          <p className="px-2.5 pb-1.5 text-xs leading-4 font-normal tracking-[0.02em] text-muted uppercase">
            {section.title}
          </p>
          <ul className="flex flex-col gap-px">
            {section.items.map(({ label, href, icon: Icon, badge }) => {
              const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-2.5 rounded-lg border border-transparent px-2.5 text-base leading-6 text-heading transition-colors duration-150",
                      active ? "border-line bg-white" : "hover:bg-white/70",
                    )}
                  >
                    <Icon className="size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
                    <span className="truncate">{label}</span>
                    {badge ? (
                      <span className="ml-auto grid size-[18px] place-items-center rounded-full bg-danger text-[11px] leading-none font-medium text-white">
                        {badge}
                        <span className="sr-only"> new</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function WebsitePill({ user }: { user: ShellUser }) {
  return (
    <Link
      href="/onboarding/website"
      className="flex h-14 items-center gap-2.5 rounded-[10px] border border-line bg-white px-3 transition-colors duration-150 hover:bg-soft"
    >
      <Initials text={user.initials} />
      <span className="min-w-0 flex-1 truncate text-sm leading-5 text-heading">creators.app/{user.username}</span>
      <ChevronRight className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

function AccountCard({ user }: { user: ShellUser }) {
  return (
    <div className="flex h-[63px] items-center gap-2.5 rounded-[10px] border border-line bg-white px-3">
      <Initials text={user.initials} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-5 font-medium text-heading">{user.name}</p>
        <p className="truncate text-[11px] leading-4 text-muted">{user.email}</p>
      </div>
      <span className="flex flex-col text-muted" aria-hidden>
        <ChevronUp className="size-3.5" strokeWidth={1.5} />
        <ChevronDown className="-mt-0.5 size-3.5" strokeWidth={1.5} />
      </span>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2" aria-label="Creators.app home">
      <span className="size-6 rounded-[6px] bg-ink" aria-hidden />
      <span className="text-base leading-6 font-semibold text-heading">Creators.app</span>
    </Link>
  );
}

/** Desktop sidebar (≥1024px): 266×1024 max, #F5F6F9, 1px #C0BEBC border — matches the Bookings frames. */
export function Sidebar({ user }: { user: ShellUser }) {
  return (
    <aside className="sticky top-0 hidden h-dvh max-h-[1024px] w-[266px] shrink-0 flex-col border border-[#c0bebc] bg-canvas px-5 pt-6 pb-6 lg:flex">
      <Brand />
      <p className="mt-6 mb-[14px] text-xs leading-4 tracking-[0.02em] text-muted uppercase">Your website</p>
      <WebsitePill user={user} />
      <div className="mt-[25px] min-h-0 flex-1 overflow-y-auto">
        <NavList />
      </div>
      <AccountCard user={user} />
    </aside>
  );
}

/** Below 1024px: top bar + inline collapsible menu (pushes content down, no overlay). */
export function MobileNav({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line bg-canvas lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="grid size-10 place-items-center rounded-lg text-heading hover:bg-white"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      {open ? (
        <div id="mobile-nav" className="animate-fade-in flex flex-col gap-4 px-4 pb-5">
          <WebsitePill user={user} />
          <NavList onNavigate={() => setOpen(false)} />
          <AccountCard user={user} />
        </div>
      ) : null}
    </div>
  );
}
