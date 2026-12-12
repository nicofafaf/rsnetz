"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";

export type GalleryItem = {
  id: string;
  category: string;
  project: string;
  location: string;
  year: number | null;
  image: { src: string; alt: string } | null;
};

type Props = {
  items: GalleryItem[];
  allLabel: string;
  emptyLabel: string;
};

export function ReferenceGallery({ items, allLabel, emptyLabel }: Props) {
  const [filter, setFilter] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = useMemo(() => Array.from(new Set(items.map((item) => item.category))), [items]);
  const visible = filter ? items.filter((item) => item.category === filter) : items;
  const open = items.find((item) => item.id === openId) ?? null;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter(null)}
          aria-pressed={!filter}
          className={`border px-4 py-2 text-xs uppercase tracking-wider transition-colors ${
            !filter ? "border-accent bg-accent-dim text-accent" : "border-mist text-ash hover:border-concrete hover:text-bone"
          }`}
        >
          {allLabel}
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            aria-pressed={filter === category}
            className={`border px-4 py-2 text-xs uppercase tracking-wider transition-colors ${
              filter === category
                ? "border-accent bg-accent-dim text-accent"
                : "border-mist text-ash hover:border-concrete hover:text-bone"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-ash">{emptyLabel}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOpenId(item.id)}
              className="group relative aspect-[4/3] overflow-hidden border border-mist bg-iron text-left transition-colors hover:border-accent"
            >
              {item.image ? (
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/15 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="flex h-12 w-12 items-center justify-center border border-accent bg-void/60 text-accent">
                  <Icon name="plus" size={20} />
                </span>
              </div>
              <span className="absolute bottom-3 left-3 right-3 text-left font-display text-sm font-semibold uppercase leading-tight text-bone">
                {item.category}
              </span>
            </button>
          ))}
        </div>
      )}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.project}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-void/95 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setOpenId(null)}
        >
          <div className="relative max-h-full w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              aria-label="Schließen"
              onClick={() => setOpenId(null)}
              className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center border border-mist text-bone transition-colors hover:border-accent hover:text-accent"
            >
              <Icon name="x" size={20} />
            </button>
            <div className="relative aspect-[4/3] w-full border border-mist bg-iron">
              {open.image ? (
                <Image src={open.image.src} alt={open.image.alt} fill sizes="90vw" className="object-contain" />
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold uppercase text-bone">{open.project}</h3>
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ash">
                {[open.category, open.location, open.year].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
