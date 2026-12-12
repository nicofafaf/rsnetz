import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "RS Netzmontagen – Sicherheitsnetze & Auffangnetze Heilbronn",
    template: "%s | RS Netzmontagen",
  },
  description:
    "RS Netzmontagen aus Heilbronn: Professionelle Netzmontage deutschlandweit. Auffangnetze, Sicherheitsnetze, Dachrandsicherung, Fassaden- & Staubschutznetze. Industriekletterer. Jetzt Angebot anfordern: +49 176 32240165",
  applicationName: "RS Netzmontagen",
  authors: [{ name: "RS Netzmontagen" }],
  creator: "Ramiz Selmani",
  keywords:
    "RS Netz,RS Netzmontagen,Netzmontage,Netzmontage Heilbronn,Sicherheitsnetze,Sicherheitsnetze Heilbronn,Auffangnetze,Auffangnetze Heilbronn,Personenauffangnetze,Auffangnetze Baden-Württemberg,Dachrandsicherung,Fassadenschutz,Fassadenschutznetze,Staubschutznetze,Industriekletterer Heilbronn,Absturzsicherung,Schutznetze montieren,Netzmontage Neckarsulm,Netzmontage Stuttgart,Heilbronn",
  formatDetection: { telephone: false, address: false, email: false },
  icons: { icon: "/icon.png", apple: "/icon.png" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "RS Netzmontagen",
    title: "RS Netzmontagen – Sicherheitsnetze & Auffangnetze",
    description: "Industriekletterer. Auffangnetze. Fassadenschutz. Wir montieren — deutschlandweit. Schnell. Zuverlässig.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "RS Netzmontagen – Sicherheitsnetze aus Heilbronn" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0C0C0D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        <link rel="preload" href="/fonts/barlow-600.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jetbrains-mono.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
