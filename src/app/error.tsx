"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-4">
      <div role="alert" className="flex w-full max-w-[440px] animate-pop-in flex-col items-center gap-6 rounded-card border border-line bg-white p-8 text-center shadow-card sm:p-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl leading-7 font-semibold text-heading">Something went wrong</h1>
          <p className="text-base leading-6 text-body">This was on our side. Try again, and if it keeps happening, sign in again.</p>
        </div>
        <Button block onClick={reset}>
          Try again
        </Button>
        {error.digest ? <p className="font-inter text-xs text-muted">Reference: {error.digest}</p> : null}
      </div>
    </div>
  );
}
