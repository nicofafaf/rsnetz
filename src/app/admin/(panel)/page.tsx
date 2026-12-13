import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PAGES } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Übersicht" };

const timeFormatter = new Intl.DateTimeFormat("de-DE", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Berlin",
});

const dayFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Berlin",
});

function since(value: Date): string {
  const minutes = Math.floor((Date.now() - value.getTime()) / 60000);
  if (minutes < 1) return "gerade eben";
  if (minutes < 60) return `vor ${minutes} Min.`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `vor ${hours} Std.`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "gestern";
  if (days < 7) return `vor ${days} Tagen`;
  return dayFormatter.format(value);
}

function preview(text: string, max = 70): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export default async function DashboardPage() {
  const [unread, total, last, messages, services, media] = await Promise.all([
    prisma.contactMessage.count({ where: { read: false, deletedAt: null } }),
    prisma.contactMessage.count({ where: { deletedAt: null } }),
    prisma.contactMessage.findFirst({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, createdAt: true },
    }),
    prisma.contactMessage.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, message: true, createdAt: true, read: true },
    }),
    prisma.service.count({ where: { deletedAt: null } }),
    prisma.media.count({ where: { deletedAt: null } }),
  ]);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Übersicht</h1>
          <p>
            {unread > 0 ? (
              <Link className="a-link" href="/admin/nachrichten?status=neu">
                {unread} neue Anfrage{unread === 1 ? "" : "n"} – jetzt ansehen
              </Link>
            ) : (
              "Alles gelesen"
            )}
          </p>
        </div>
        <Link className="a-link" href="/" target="_blank" rel="noopener">
          Website ↗
        </Link>
      </div>

      <div className="dash-grid">
        <Link className={`dash-tile${unread > 0 ? " dash-tile--alert" : ""}`} href="/admin/nachrichten">
          <span>Neu</span>
          <strong>{unread}</strong>
          <small>ungelesen</small>
        </Link>

        <Link className="dash-tile" href="/admin/nachrichten">
          <span>Anfragen</span>
          <strong>{total}</strong>
          <small>gesamt</small>
        </Link>

        <Link className="dash-tile" href={last ? `/admin/nachrichten/${last.id}` : "/admin/nachrichten"}>
          <span>Letzte</span>
          <strong>{last ? timeFormatter.format(last.createdAt) : "–"}</strong>
          <small>{last ? since(last.createdAt) : "noch keine"}</small>
        </Link>

        <Link className="dash-tile" href="/admin/leistungen">
          <span>Leistungen</span>
          <strong>{services}</strong>
          <small>Einträge</small>
        </Link>

        <Link className="dash-tile" href="/admin/bilder">
          <span>Galerie</span>
          <strong>{media}</strong>
          <small>Bilder</small>
        </Link>

        <Link className="dash-tile" href="/admin/texte">
          <span>Seiten</span>
          <strong>{PAGES.length}</strong>
          <small>Texte</small>
        </Link>
      </div>

      <div className="dash-section">
        <h2>Letzte Anfragen</h2>
        <Link className="a-link" href="/admin/nachrichten">
          Alle
        </Link>
      </div>

      {messages.length === 0 ? (
        <p className="small-note">Noch keine Anfragen.</p>
      ) : (
        <div className="dash-list">
          {messages.map((message) => (
            <Link className="dash-msg" href={`/admin/nachrichten/${message.id}`} key={message.id}>
              {message.read ? null : <span className="dot" aria-label="Ungelesen" />}
              <span className="dash-msg__body">
                <span className="dash-msg__name">{message.name}</span>
                <span className="dash-msg__text">{preview(message.message)}</span>
              </span>
              <span className="dash-msg__time">{since(message.createdAt)}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
