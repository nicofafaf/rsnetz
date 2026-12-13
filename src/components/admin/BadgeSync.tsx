"use client";

import { useEffect } from "react";

type BadgeNavigator = Navigator & {
  setAppBadge?: (contents?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

export function BadgeSync() {
  useEffect(() => {
    let stopped = false;

    async function apply() {
      try {
        const response = await fetch("/api/admin/unread", { cache: "no-store" });
        if (!response.ok || stopped) return;
        const data = (await response.json()) as { unread?: number };
        const unread = Number(data.unread ?? 0);
        const nav = navigator as BadgeNavigator;
        if (unread > 0 && typeof nav.setAppBadge === "function") {
          await nav.setAppBadge(unread).catch(() => {});
        } else if (typeof nav.clearAppBadge === "function") {
          await nav.clearAppBadge().catch(() => {});
        }
      } catch {
        /* Kein Netz: Badge bleibt wie er ist. */
      }
    }

    apply();
    const timer = window.setInterval(apply, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") apply();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", apply);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", apply);
    };
  }, []);

  return null;
}
