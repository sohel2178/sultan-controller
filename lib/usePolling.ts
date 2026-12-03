"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `fn` now and then every `intervalMs` while the tab is visible.
 * Hidden tabs make no requests; on return the data is refreshed once right away.
 */
export function usePolling(
  fn: () => unknown,
  intervalMs: number,
  { enabled = true, deps = [] }: { enabled?: boolean; deps?: unknown[] } = {}
) {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setInterval> | null = null;

    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    const start = () => {
      stop();
      fnRef.current();
      timer = setInterval(() => fnRef.current(), intervalMs);
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, intervalMs, ...deps]);
}
