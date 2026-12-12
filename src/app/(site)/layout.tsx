import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Atmosphere } from "@/components/site/Atmosphere";
import { CookieBanner } from "@/components/site/CookieBanner";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Toast } from "@/components/site/Toast";
import { getSiteData } from "@/lib/public";
import { absolute, siteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  const other: Record<string, string> = {};
  if (settings.seo.bingVerification) other["msvalidate.01"] = settings.seo.bingVerification;
  return {
    verification: {
      google: settings.seo.googleVerification || undefined,
      other: Object.keys(other).length ? other : undefined,
    },
    openGraph: { url: siteUrl() },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, logo, activeServices, t } = await getSiteData();
  const { contact, design } = settings;

  const style: CSSProperties = {};
  if (design.accent.toLowerCase() !== "#2fc14e") {
    Object.assign(style, {
      "--color-accent": design.accent,
      "--color-accent-l": `color-mix(in srgb, ${design.accent} 72%, white)`,
      "--color-accent-dim": `color-mix(in srgb, ${design.accent} 12%, transparent)`,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl()}/#business`,
    name: contact.company,
    legalName: `${contact.company} – ${contact.owner}`,
    description: t("start", "meta.description"),
    slogan: `${t("start", "hero.title1")} ${t("start", "hero.title2")}`,
    telephone: contact.phone,
    email: contact.email,
    founder: contact.owner,
    url: siteUrl(),
    image: absolute("/og.jpg"),
    logo: absolute("/icon.png"),
    priceRange: "€€",
    currenciesAccepted: "EUR",
    paymentAccepted: "Rechnung, Überweisung",
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.street,
      addressLocality: contact.city,
      postalCode: contact.zip,
      addressRegion: "Baden-Württemberg",
      addressCountry: "DE",
    },
    geo: { "@type": "GeoCoordinates", latitude: 49.1427, longitude: 9.2109 },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${contact.street} ${contact.zip} ${contact.city}`
    )}`,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
    ],
    areaServed: [
      { "@type": "City", name: "Heilbronn" },
      { "@type": "City", name: "Neckarsulm" },
      { "@type": "City", name: "Bad Friedrichshall" },
      { "@type": "City", name: "Lauffen am Neckar" },
      { "@type": "City", name: "Weinsberg" },
      { "@type": "City", name: "Eppingen" },
      { "@type": "City", name: "Bietigheim-Bissingen" },
      { "@type": "City", name: "Ludwigsburg" },
      { "@type": "City", name: "Stuttgart" },
      { "@type": "City", name: "Sinsheim" },
      { "@type": "AdministrativeArea", name: "Baden-Württemberg" },
      { "@type": "Country", name: "Deutschland" },
    ],
    knowsAbout: [
      "Auffangnetze",
      "Personenauffangnetze",
      "Sicherheitsnetze",
      "Dachrandsicherung",
      "Fassadenschutznetze",
      "Staubschutznetze",
      "Industriekletterer",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Leistungen – ${contact.company}`,
      itemListElement: activeServices.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.excerpt,
          areaServed: "DE",
          provider: { "@id": `${siteUrl()}/#business` },
        },
      })),
    },
  };

  return (
    <div style={style}>
      <style dangerouslySetInnerHTML={{ __html: `html{font-size:${(design.fontSize / 16) * 100}%}` }} />
      <Atmosphere />
      <a href="#main-content" className="skip-link">
        Zum Inhalt springen
      </a>
      <Header contact={contact} logo={logo} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer contact={contact} logo={logo} />
      <CookieBanner />
      <WhatsAppButton phoneRaw={contact.phoneRaw} />
      <Toast />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
