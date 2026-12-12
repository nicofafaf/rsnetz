import Link from "next/link";
import { redirect } from "next/navigation";
import "../admin.css";
import { adminExists, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Verwaltung",
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await adminExists())) redirect("/admin/setup");
  const session = await requireSession();
  const unread = await prisma.contactMessage
    .count({ where: { read: false, deletedAt: null } })
    .catch(() => 0);

  return (
    <div className="admin-body">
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
