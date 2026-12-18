"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, CircleAlert, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "success" | "error" | "info";
export type ToastInput = { message: string; tone?: Tone; action?: { label: string; onClick: () => void } };
type ToastItem = ToastInput & { id: number };

const ToastContext = createContext<(t: ToastInput) => void>(() => {});

/** Show a toast (C32 style). Mounted once in the app shell. */
export function useToast() {
  return useContext(ToastContext);
}

const DURATION = 6000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const seq = useRef(0);

  const show = useCallback((t: ToastInput) => {
    seq.current += 1;
    setToast({ ...t, id: seq.current });
  }, []);

  useEffect(() => {
    if (!toast) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), DURATION);
    return () => clearTimeout(timer.current);
  }, [toast]);

  const value = useMemo(() => show, [show]);
  const tone = toast?.tone ?? "success";
  const Icon = tone === "success" ? Check : tone === "error" ? CircleAlert : Info;

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center px-4"
      >
        {toast ? (
          <div
            key={toast.id}
            className={cn(
              "animate-toast-in pointer-events-auto flex min-h-[41px] max-w-full items-center gap-3 rounded-[10px] py-2.5 pr-[17px] pl-[18px] text-white shadow-[0_8px_24px_rgb(24_23_29/0.16)]",
              tone === "success" && "bg-[#1a9e58]",
              tone === "error" && "bg-danger",
              tone === "info" && "bg-ink",
            )}
          >
            <Icon className="size-[15px] shrink-0" strokeWidth={1.75} aria-hidden />
            <p className="min-w-0 text-sm leading-[17px] font-medium">{toast.message}</p>
            {toast.action ? (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setToast(null);
                }}
                className="ml-0.5 shrink-0 rounded-sm text-sm leading-[17px] font-semibold underline underline-offset-2 focus-visible:outline-white"
              >
                {toast.action.label}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}
