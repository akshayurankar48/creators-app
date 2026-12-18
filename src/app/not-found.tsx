import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <AuthBackdrop align="center">
      <div className="flex w-full max-w-[440px] animate-pop-in flex-col items-center gap-6 rounded-card border border-line bg-white p-8 text-center shadow-card sm:p-12">
        <p className="font-inter text-xs leading-[15px] tracking-[0.1em] text-muted">ERROR 404</p>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl leading-7 font-semibold text-heading">This page doesn&apos;t exist</h1>
          <p className="text-base leading-6 text-body">The link may be old, or the page may have moved.</p>
        </div>
        <ButtonLink href="/continue">Go to Creators.app</ButtonLink>
      </div>
    </AuthBackdrop>
  );
}
