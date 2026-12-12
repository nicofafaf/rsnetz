"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { mediaSrc } from "@/lib/media-url";
import type { Media } from "@prisma/client";
import type { ContactSettings } from "@/lib/settings";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/uber-uns", label: "Über Uns" },
  { href: "/#leistungen", label: "Leistungen" },
  { href: "/referenzen", label: "Referenzen" },
];

export function Header({ contact, logo }: { contact: ContactSettings; logo: Media | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
          scrolled ? "border-mist bg-void/95 backdrop-blur-md" : "border-transparent bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Hauptnavigation">
          <Link aria-label="Zur Startseite" href="/">
            <span className="logo-wrap group relative inline-flex items-center" aria-label={contact.company}>
              <span className="logo-wrap__aura pointer-events-none absolute -inset-3 rounded-full" aria-hidden="true" />
              <span className="logo-wrap__glow pointer-events-none absolute -inset-2 rounded-full" aria-hidden="true" />
              {logo ? (
                <Image
                  src={mediaSrc(logo.filename)}
                  alt={contact.company}
                  width={logo.width || 221}
                  height={logo.height || 140}
                  priority
                  unoptimized
                  className="logo-mark relative z-10 h-11 w-auto select-none sm:h-12"
                />
              ) : (
                <span className="relative z-10 font-display text-2xl font-semibold uppercase tracking-wide text-bone">
                  {contact.company}
                </span>
              )}
            </span>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                className="text-sm font-medium text-ash transition-colors hover:text-bone"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={`tel:${contact.phoneRaw}`}
              className="flex items-center gap-2 font-mono text-xs text-ash transition-colors hover:text-accent"
            >
              <Icon name="phone" size={15} />
              <span>{contact.phone}</span>
            </a>
            <Link
              className="btn-arrow inline-flex items-center justify-center gap-2 bg-accent px-7 py-3 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void transition-all duration-300 hover:bg-accent-l"
              href="/#kontakt"
            >
              Angebot anfragen
            </Link>
          </div>

          <button
            type="button"
            className="text-bone lg:hidden"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "x" : "menu"} size={26} />
          </button>
        </nav>
      </header>

      {open ? (
        <div id="mobile-menu" className="fixed inset-0 z-40 bg-void/98 pt-24 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 sm:px-8">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-mist py-4 font-display text-2xl font-semibold uppercase tracking-wide text-bone"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#kontakt"
              onClick={() => setOpen(false)}
              className="mt-6 inline-flex items-center justify-center gap-2 bg-accent px-7 py-4 font-display text-sm font-semibold uppercase tracking-wide text-void"
            >
              Angebot anfragen <Icon name="arrow-right" size={16} />
            </Link>
            <a
              href={`tel:${contact.phoneRaw}`}
              className="mt-4 flex items-center justify-center gap-2 border border-mist px-7 py-4 font-mono text-sm text-bone"
            >
              <Icon name="phone" size={16} /> {contact.phone}
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
