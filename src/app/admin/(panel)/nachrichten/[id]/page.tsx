import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import {
  deleteMessageAction,
  markMessageDoneAction,
  saveMessageAction,
  toggleMessageAction,
} from "@/app/admin/actions";
import {
  STATUS_LABEL,
  STATUS_VALUES,
  mailHref,
  phoneHref,
  statusClass,
  whatsappHref,
} from "@/lib/message-status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Anfrage" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> };

export default async function MessageDetailPage({ params, searchParams }: Props) {
  const session = await requireSession();
  const { id } = await params;
  const { ok } = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message || message.deletedAt) notFound();

  const call = phoneHref(message.phone);
  const whatsapp = whatsappHref(
    message.phone,
    `Hallo ${message.name}, hier ist RS Netzmontagen. Vielen Dank für Ihre Anfrage.`,
  );
  const mail = mailHref(message.email, "Ihre Anfrage an RS Netzmontagen");

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{message.name}</h1>
          <p>{formatDateTime(message.createdAt)}</p>
        </div>
        <div className="admin-head__actions">
          <span className={`badge-status ${statusClass(message.status)}`}>{STATUS_LABEL[message.status] ?? message.status}</span>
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
            <a className="a-link" href={mail}>
              {message.email}
            </a>
          </div>
          <div className="a-field">
            <label>Telefon</label>
            {call ? (
              <a className="a-link" href={call}>
                {message.phone}
              </a>
            ) : (
              <span>–</span>
            )}
          </div>
          <div className="a-field">
            <label>Ort</label>
            <span>{message.location || "–"}</span>
          </div>
          <div className="a-field">
            <label>Status</label>
            <span>{STATUS_LABEL[message.status] ?? message.status}</span>
          </div>
        </div>

        <div className="a-field">
          <label>Nachricht</label>
          <div className="msg-body">{message.message}</div>
        </div>

        {message.note ? (
          <div className="a-field">
            <label>Notiz</label>
            <div className="msg-note">{message.note}</div>
          </div>
        ) : null}
      </div>

      <div className="a-card">
        <div className="a-card__head">
          <h2>Status und Notiz</h2>
        </div>
        <form action={saveMessageAction}>
          <input type="hidden" name="csrf" value={session.csrfToken} />
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="back" value={`/admin/nachrichten/${message.id}?ok=1`} />
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" defaultValue={message.status}>
                {STATUS_VALUES.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_LABEL[value]}
                  </option>
                ))}
              </select>
            </div>
            <div className="a-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="note">Notiz (nur intern)</label>
              <textarea id="note" name="note" rows={3} defaultValue={message.note} placeholder="z. B. Rückruf am Montag" />
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Speichern
            </button>
          </div>
        </form>
      </div>

      <div className="msg-secondary">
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

      <div className="msg-quick" aria-label="Schnellaktionen">
        {call ? (
          <a className="a-btn" href={call}>
            Anrufen
          </a>
        ) : (
          <span className="a-btn is-disabled" aria-disabled="true">
            Kein Telefon
          </span>
        )}
        <a className="a-btn" href={mail}>
          E-Mail
        </a>
        {whatsapp ? (
          <a className="a-btn" href={whatsapp} target="_blank" rel="noopener">
            WhatsApp
          </a>
        ) : (
          <span className="a-btn is-disabled" aria-disabled="true">
            Kein WhatsApp
          </span>
        )}
        {message.status !== "erledigt" ? (
          <form action={markMessageDoneAction}>
            <input type="hidden" name="csrf" value={session.csrfToken} />
            <input type="hidden" name="id" value={message.id} />
            <input type="hidden" name="back" value={`/admin/nachrichten/${message.id}?ok=1`} />
            <button className="a-btn a-btn--primary" type="submit">
              Erledigt
            </button>
          </form>
        ) : (
          <span className="a-btn is-disabled" aria-disabled="true">
            Erledigt
          </span>
        )}
      </div>
    </>
  );
}
