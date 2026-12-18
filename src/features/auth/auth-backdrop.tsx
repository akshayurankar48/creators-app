import type { ReactNode } from "react";
import { LandingPage } from "@/features/landing/landing-page";
import { cn } from "@/lib/cn";

/**
 * Auth/onboarding screens sit on the landing page, faded and blurred
 * (Figma: white 80% + 4px background blur on 3a; white 50% + 18.6px blur elsewhere).
 */
export function AuthBackdrop({
  children,
  variant = "heavy",
  align = variant === "light" ? "center" : "top",
}: {
  children: ReactNode;
  variant?: "light" | "heavy";
  /** Step cards sit at a fixed top (251px on the 960px frames); the welcome card is centred. */
  align?: "center" | "top";
}) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden select-none sm:block">
        <LandingPage inert />
      </div>
      <div
        className={cn(
          "absolute inset-0 hidden sm:block",
          variant === "light" ? "bg-white/80 backdrop-blur-[2px]" : "bg-white/50 backdrop-blur-[9px]",
        )}
      />
      <main
        id="main"
        className={cn(
          "relative flex min-h-dvh items-start justify-center px-4 py-6 sm:py-10",
          align === "center" ? "sm:items-center" : "sm:pt-[max(2.5rem,calc(50dvh-229px))]",
        )}
      >
        {children}
      </main>
    </div>
  );
}
