import type { Metadata, Viewport } from "next";
import "../admin.css";
import { PwaSetup } from "@/components/admin/PwaSetup";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anmelden",
  applicationName: "RS Netzmontagen",
  robots: { index: false, follow: false },
  icons: { icon: "/icons/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "RS Verwaltung" },
};

export const viewport: Viewport = {
  themeColor: "#0C0C0D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-body">
      <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
      <PwaSetup />
      {children}
    </div>
  );
}
