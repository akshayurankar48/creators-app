"use client";

import { useSyncExternalStore } from "react";

// One shared 15-second clock for every countdown on the page.
const TICK_MS = 15_000;
let current = Date.now();
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    current = Date.now();
    timer = setInterval(() => {
      current = Date.now();
      listeners.forEach((l) => l());
    }, TICK_MS);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/**
 * Current time that ticks every 15s. The server render and hydration use `serverNow`
 * (so relative times never mismatch); the client switches to the live clock right after.
 */
export function useNow(serverNow: number) {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => serverNow,
  );
}
