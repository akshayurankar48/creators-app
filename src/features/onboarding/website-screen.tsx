"use client";

import { useState, useTransition } from "react";
import { CreditCard, Image as ImageIcon, Link2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/spinner";
import { finishWebsite } from "./actions";
import { SITE_COLORS, SITE_FONTS, type SiteColor, type SiteFont } from "./schema";
import { SitePreview } from "./site-preview";

/** 3g Here's your website: live preview (left) + "Make it yours" (right). */
export function WebsiteScreen({
  username,
  initialColor,
  initialFont,
}: {
  username: string;
  initialColor: SiteColor;
  initialFont: SiteFont;
}) {
  const [color, setColor] = useState<SiteColor>(initialColor);
  const [font, setFont] = useState<SiteFont>(initialFont);
  const [pending, setPending] = useState<"complete" | "skip" | null>(null);
  const [error, setError] = useState(false);
  const [, startTransition] = useTransition();

  const accent = SITE_COLORS.find((c) => c.id === color)!.hex;
  const fontClass = SITE_FONTS.find((f) => f.id === font)!.className;

  function finish(kind: "complete" | "skip") {
    setPending(kind);
    setError(false);
    startTransition(async () => {
      try {
        const res = await finishWebsite(kind === "complete" ? { color, font } : null);
        if (res && !res.ok) setError(true);
      } catch (e) {
        // redirect() throws a special error that Next handles; anything else is a real failure.
        if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw e;
        setError(true);
      } finally {
        setPending(null);
      }
    });
  }

  return (
    <main className="mx-auto w-full max-w-[848px] px-4 xl:max-w-[1440px] pt-8 pb-16 font-inter sm:px-6 lg:pt-10 xl:px-12">
      <header className="text-center">
        <h1 className="text-[26px] leading-[32px] font-bold text-heading sm:text-[30px] sm:leading-[36px]">
          Here&apos;s your website
        </h1>
        <p className="text-[15px] leading-[22px] text-body">
          Preview and customize the look — you can always change this later.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-[42px] xl:grid-cols-[minmax(0,800px)_minmax(0,511px)]">
        <div className="min-w-0">
          <SitePreview username={username} accent={accent} fontClass={fontClass} />
        </div>

        <div className="flex min-w-0 flex-col gap-[13px] xl:pt-1">
          <section
            aria-labelledby="make-it-yours"
            className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_16px_rgb(0_0_0_/_0.06)] sm:px-7 sm:pt-[28px] sm:pb-[76px]"
          >
            <h2 id="make-it-yours" className="text-[20px] leading-[26px] font-bold text-heading">
              Make it yours
            </h2>
            <p className="mt-[22px] text-sm leading-[17px] text-body">Pick a look for your site. You can change this anytime.</p>

            <fieldset className="mt-[23px]">
              <legend className="text-sm leading-[17px] text-body">Color</legend>
              <div className="mt-[23px] flex flex-wrap gap-x-4 gap-y-3" role="radiogroup" aria-label="Color">
                {SITE_COLORS.map((c) => {
                  const selected = c.id === color;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setColor(c.id)}
                      className="group flex w-12 flex-col items-center gap-[6px] rounded-md"
                    >
                      <span
                        className={cn(
                          "grid size-12 place-items-center rounded-full border-2 transition-colors",
                          selected ? "border-ink-2" : "border-transparent group-hover:border-line",
                        )}
                      >
                        <span className="size-9 rounded-full" style={{ background: c.hex }} />
                      </span>
                      <span className="text-xs leading-[15px] text-muted">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-[22px]">
              <legend className="text-sm leading-[17px] text-body">Font</legend>
              <div className="mt-[23px] flex flex-col gap-[11px]" role="radiogroup" aria-label="Font">
                {SITE_FONTS.map((f) => {
                  const selected = f.id === font;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setFont(f.id)}
                      className={cn(
                        "flex h-11 w-full items-center gap-3 rounded-md border bg-sand px-[15px] text-left transition-colors",
                        selected ? "border-ink-2 shadow-[0_0_0_1px_var(--color-ink-2)]" : "border-line hover:border-line-2",
                      )}
                    >
                      <span className={cn("w-[22px] text-[18px] leading-none text-heading", f.className)}>Aa</span>
                      <span className="text-sm leading-[17px] text-heading">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </section>

          <ul className="flex flex-col gap-[19px] rounded-2xl border border-line bg-white p-5 shadow-[0_4px_16px_rgb(0_0_0_/_0.06)] sm:px-7 sm:py-[30px]">
            <Feature icon={<ImageIcon className="size-[18px]" strokeWidth={1.5} />}>Post exclusive content for your subscribers</Feature>
            <Feature icon={<CreditCard className="size-[18px]" strokeWidth={1.5} />}>Sell memberships &amp; one-off unlocks</Feature>
            <Feature icon={<Link2 className="size-[18px] -rotate-45" strokeWidth={1.5} />}>Replace every other bio link with this one</Feature>
          </ul>
        </div>
      </div>

      <div className="mt-[42px] flex flex-col gap-4 sm:flex-row sm:gap-[17px]">
        <button
          type="button"
          onClick={() => finish("complete")}
          disabled={pending !== null}
          className="inline-flex h-16 items-center justify-center gap-2 rounded-md bg-brand px-[21px] text-base leading-6 font-medium text-white transition-colors hover:bg-[#4b22ee] disabled:opacity-80"
        >
          {pending === "complete" ? <Spinner className="size-4" /> : null}
          Complete Building the Website
        </button>
        <button
          type="button"
          onClick={() => finish("skip")}
          disabled={pending !== null}
          className="inline-flex h-16 items-center justify-center gap-2 rounded-md border border-line bg-soft px-[38px] text-base leading-6 text-heading transition-colors hover:bg-[#f3f2ee] disabled:opacity-80"
        >
          {pending === "skip" ? <Spinner className="size-4" /> : null}
          Skip to Dashboard
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          Something went wrong. Please try again.
        </p>
      ) : null}
    </main>
  );
}

function Feature({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-base leading-6 text-body">
      <span className="shrink-0 text-heading">{icon}</span>
      {children}
    </li>
  );
}
