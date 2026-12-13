import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { deleteMessageAction, toggleMessageAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> };

export default async function MessageDetailPage({ params, searchParams }: Props) {
  const session = await requireSession();
  const { id } = await params;
  const { ok } = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message || message.deletedAt) notFound();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{message.name}</h1>
          <p>{formatDateTime(message.createdAt)}</p>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/admin/nachrichten">
            Zurück
          </Link>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      <div className="a-card">
        <div className="a-grid-2">
          <div className="a-field">
            <label>E-Mail</label>
            <a className="a-link" href={`mailto:${message.email}`}>
              {message.email}
            </a>
          </div>
          <div className="a-field">
            <label>Telefon</label>
            <span>{message.phone || "–"}</span>
          </div>
          <div className="a-field">
            <label>Ort</label>
            <span>{message.location || "–"}</span>
          </div>
          <div className="a-field">
            <label>Status</label>
            <span>{message.read ? "Gelesen" : "Neu"}</span>
          </div>
        </div>

        <div className="a-field">
          <label>Nachricht</label>
          <div className="msg-body">{message.message}</div>
        </div>

        <div className="a-actions a-actions--sticky">
          <a className="a-btn a-btn--primary" href={`mailto:${message.email}?subject=${encodeURIComponent("Ihre Anfrage an RS Netzmontagen")}`}>
            Antworten
          </a>
          <form action={toggleMessageAction}>
            <input type="hidden" name="csrf" value={session.csrfToken} />
            <input type="hidden" name="id" value={message.id} />
                                <input type="hidden" name="back" value={`/admin/nachrichten/${message.id}?ok=1`} />
            <button className="a-btn" type="submit">
              {message.read ? "Als ungelesen" : "Als gelesen"}
            </button>
          </form>
          <form action={deleteMessageAction}>
            <input type="hidden" name="csrf" value={session.csrfToken} />
            <input type="hidden" name="id" value={message.id} />
            <button className="a-btn a-btn--danger" type="submit">
              Löschen
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
