import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { mediaSrc } from "@/lib/media-url";
import type { Media } from "@prisma/client";
import type { ContactSettings } from "@/lib/settings";
import { CookieSettingsButton } from "./CookieSettingsButton";

export function Footer({ contact, logo }: { contact: ContactSettings; logo: Media | null }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-mist bg-steel">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-3">
        <div>
          <span className="logo-wrap group relative inline-flex items-center" aria-label={contact.company}>
            <span className="logo-wrap__aura pointer-events-none absolute -inset-3 rounded-full" aria-hidden="true" />
            <span className="logo-wrap__glow pointer-events-none absolute -inset-2 rounded-full" aria-hidden="true" />
            {logo ? (
              <Image
                src={mediaSrc(logo.filename)}
                alt={contact.company}
                width={logo.width || 221}
                height={logo.height || 140}
                unoptimized
                className="logo-mark relative z-10 h-11 w-auto select-none sm:h-12"
              />
            ) : (
              <span className="relative z-10 font-display text-2xl font-semibold uppercase tracking-wide text-bone">
                {contact.company}
              </span>
            )}
          </span>
          <p className="mt-5 max-w-xs text-sm font-light leading-relaxed text-ash">
            {contact.company} – Ihr Experte für Auffang- und Sicherheitsnetze. Professionell. Zuverlässig. Deutschlandweit.
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">Navigation</h3>
          <ul className="mt-5 space-y-3">
            <li>
              <Link className="text-sm text-ash transition-colors hover:text-bone" href="/">
                Home
              </Link>
            </li>
            <li>
              <Link className="text-sm text-ash transition-colors hover:text-bone" href="/uber-uns">
                Über Uns
              </Link>
            </li>
            <li>
              <Link className="text-sm text-ash transition-colors hover:text-bone" href="/#leistungen">
                Leistungen
              </Link>
            </li>
            <li>
              <Link className="text-sm text-ash transition-colors hover:text-bone" href="/referenzen">
                Referenzen
              </Link>
            </li>
            <li>
              <Link className="text-sm text-ash transition-colors hover:text-bone" href="/#kontakt">
                Kontakt
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">Kontakt</h3>
          <ul className="mt-5 space-y-4 text-sm text-ash">
            <li className="flex items-start gap-3">
              <Icon name="map-pin" size={16} className="mt-0.5 shrink-0 text-accent" />
              <span>
                {contact.street}, {contact.zip} {contact.city}
              </span>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="phone" size={16} className="shrink-0 text-accent" />
              <a href={`tel:${contact.phoneRaw}`} className="font-mono transition-colors hover:text-bone">
                {contact.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="mail" size={16} className="shrink-0 text-accent" />
              <a href={`mailto:${contact.email}`} className="transition-colors hover:text-bone">
                {contact.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Icon name="clock" size={16} className="mt-0.5 shrink-0 text-accent" />
              <span>
                {contact.hours}
                <br />
                Telefon: {contact.hoursNote.replace(/^Telefon\s*/i, "")}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-mist">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-ash sm:flex-row sm:px-8">
          <p>
            © {year} {contact.company}. Alle Rechte vorbehalten.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:justify-end">
            <Link className="transition-colors hover:text-bone" href="/impressum">
              Impressum
            </Link>
            <Link className="transition-colors hover:text-bone" href="/datenschutz">
              Datenschutz
            </Link>
            <CookieSettingsButton />
            <Link
              className="inline-flex min-h-[44px] items-center border border-mist px-4 font-mono text-xs uppercase tracking-[0.15em] text-bone transition-colors hover:border-accent hover:text-accent"
              href="/admin"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
