import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import "../admin.css";
import { adminExists, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { PwaSetup } from "@/components/admin/PwaSetup";
import { InstallHint } from "@/components/admin/InstallHint";
import { BadgeSync } from "@/components/admin/BadgeSync";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verwaltung",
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

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await adminExists())) redirect("/admin/setup");
  const session = await requireSession();
  const unread = await prisma.contactMessage
    .count({ where: { read: false, deletedAt: null } })
    .catch(() => 0);

  return (
    <div className="admin-body">
      <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
      <PwaSetup />
      <BadgeSync />
      <InstallHint />
      <div className="admin-shell">
        <aside className="admin-side">
          <Link className="admin-brand" href="/admin">
            RS NETZMONTAGEN
            <small>SICHERHEITSNETZE</small>
          </Link>
          <AdminNav unread={unread} />
          <div className="admin-side__foot">
            <span style={{ wordBreak: "break-all" }}>{session.email}</span>
            <Link href="/" target="_blank" rel="noopener">
              Website öffnen ↗
            </Link>
            <form action={logoutAction}>
              <input type="hidden" name="csrf" value={session.csrfToken} />
              <button className="a-btn a-btn--sm" type="submit" style={{ background: "transparent", color: "#fff", borderColor: "#3a434d" }}>
                Abmelden
              </button>
            </form>
          </div>
        </aside>
        <div className="admin-main">
          <div className="admin-mobile-bar">
            <span>{session.email}</span>
            <form action={logoutAction}>
              <input type="hidden" name="csrf" value={session.csrfToken} />
              <button className="a-btn a-btn--sm" type="submit">
                Abmelden
              </button>
            </form>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
