"use client";

import { useEffect, useState } from "react";

type ToastItem = { id: number; title: string; description?: string };

export function Toast() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ title: string; description?: string }>).detail;
      if (!detail?.title) return;
      const id = Date.now() + Math.random();
      setItems((current) => [...current, { id, ...detail }]);
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, 6000);
    };
    window.addEventListener("rs-toast", onToast);
    return () => window.removeEventListener("rs-toast", onToast);
  }, []);

  if (!items.length) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className="pointer-events-auto border border-mist border-l-2 border-l-accent bg-iron p-4 shadow-2xl"
        >
          <p className="font-display text-sm font-semibold uppercase tracking-wide text-bone">{item.title}</p>
          {item.description ? <p className="mt-1 text-xs font-light text-ash">{item.description}</p> : null}
        </div>
      ))}
    </div>
  );
}
