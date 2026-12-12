import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [unread, messages, services, references, media, trash] = await Promise.all([
    prisma.contactMessage.count({ where: { read: false, deletedAt: null } }),
    prisma.contactMessage.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.service.count({ where: { deletedAt: null } }),
    prisma.reference.count({ where: { deletedAt: null } }),
    prisma.media.count({ where: { deletedAt: null } }),
    Promise.all([
      prisma.service.count({ where: { deletedAt: { not: null } } }),
      prisma.reference.count({ where: { deletedAt: { not: null } } }),
      prisma.media.count({ where: { deletedAt: { not: null } } }),
      prisma.contactMessage.count({ where: { deletedAt: { not: null } } }),
    ]).then((counts) => counts.reduce((sum, value) => sum + value, 0)),
  ]);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Übersicht</h1>
          <p>Website rsnetz.info</p>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/" target="_blank" rel="noopener">
            Website öffnen ↗
          </Link>
          <Link className="a-btn a-btn--accent" href="/admin/texte">
            Texte bearbeiten
          </Link>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi">
          <span>Ungelesen</span>
          <strong>{unread}</strong>
        </div>
        <div className="kpi">
          <span>Leistungen</span>
          <strong>{services}</strong>
        </div>
        <div className="kpi">
          <span>Referenzen</span>
          <strong>{references}</strong>
        </div>
        <div className="kpi">
          <span>Bilder</span>
          <strong>{media}</strong>
        </div>
      </div>

      <div className="a-card">
        <div className="a-card__head">
          <h2>Nachrichten</h2>
          <Link className="a-link" href="/admin/nachrichten">
            Alle anzeigen
          </Link>
        </div>
        {messages.length === 0 ? (
          <p className="small-note">Noch keine Anfragen.</p>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>E-Mail</th>
                  <th>Datum</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message.id}>
                    <td>
                      <Link className="strong" href={`/admin/nachrichten/${message.id}`}>
                        {message.name}
                      </Link>
                    </td>
                    <td className="muted">{message.email}</td>
                    <td className="muted">{formatDate(message.createdAt)}</td>
                    <td style={{ textAlign: "right" }}>
                      {message.read ? null : <span className="dot" aria-label="Ungelesen" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="a-card">
        <div className="a-card__head">
          <h2>Schnellzugriff</h2>
          <Link className="a-link" href="/admin/papierkorb">
            Papierkorb: {trash}
          </Link>
        </div>
        <div className="quick">
          <Link href="/admin/leistungen">
            Leistungen <span aria-hidden="true">→</span>
          </Link>
          <Link href="/admin/bilder">
            Bilder <span aria-hidden="true">→</span>
          </Link>
          <Link href="/admin/referenzen">
            Referenzen <span aria-hidden="true">→</span>
          </Link>
          <Link href="/admin/einstellungen">
            Einstellungen <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </>
  );
}
