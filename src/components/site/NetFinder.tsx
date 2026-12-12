"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";

type FinderService = {
  slug: string;
  title: string;
  excerpt: string;
  image: { src: string; alt: string } | null;
};

type Option = { label: string; icon: string; slug: string };

type Props = {
  services: FinderService[];
  options: Option[];
  badge: string;
  question: string;
  cta: string;
};

export function NetFinder({ services, options, badge, question, cta }: Props) {
  const [active, setActive] = useState(options[0]?.slug ?? services[0]?.slug ?? "");
  const current = services.find((service) => service.slug === active) ?? services[0];

  return (
    <div className="glow-accent relative overflow-hidden border border-mist/70 bg-gradient-to-b from-iron to-steel p-6">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <span className="eyebrow inline-block text-[0.6rem]">Netz-Finder</span>
        <span className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider text-accent">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {badge}
        </span>
      </div>

      <h3 className="relative mt-3 font-display text-2xl font-semibold uppercase text-bone">{question}</h3>

      <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const isActive = option.slug === active;
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(option.slug)}
              className={`group/btn flex flex-col items-center gap-2 border px-3 py-4 text-center transition-all duration-300 ${
                isActive
                  ? "border-accent bg-accent-dim text-bone"
                  : "border-mist text-ash hover:border-concrete hover:text-bone"
              }`}
            >
              <Icon name={option.icon} size={22} className={isActive ? "text-accent" : ""} />
              <span className="text-[0.7rem] font-medium uppercase leading-tight tracking-wide">{option.label}</span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-5 min-h-[260px]">
        {current ? (
          <div key={current.slug} className="animate-[fadeUp_.35s_ease]">
            <div className="relative aspect-[16/9] overflow-hidden rounded-sm border border-mist">
              {current.image ? (
                <Image
                  src={current.image.src}
                  alt={current.image.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-transparent" />
              <span className="absolute left-3 top-3 flex items-center gap-1.5 border border-accent/60 bg-void/70 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-wider text-accent backdrop-blur-sm">
                <Icon name="check" size={12} /> Empfohlen
              </span>
              <h4 className="absolute bottom-3 left-3 right-3 font-display text-xl font-semibold uppercase leading-tight text-bone text-glow-accent">
                {current.title}
              </h4>
            </div>
            <p className="mt-4 text-sm font-light leading-relaxed text-ash">{current.excerpt}</p>
            <Link
              href="/#kontakt"
              className="btn-arrow cta-glow mt-5 inline-flex items-center justify-center gap-2 bg-accent px-7 py-3 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void hover:bg-accent-l"
            >
              {cta} <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
