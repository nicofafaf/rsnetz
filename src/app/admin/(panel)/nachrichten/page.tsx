import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { toggleMessageAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Nachrichten" };

type Props = { searchParams: Promise<{ ok?: string }> };

function preview(text: string, max = 90): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export default async function MessagesPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok } = await searchParams;
  const messages = await prisma.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  const unread = messages.filter((message) => !message.read).length;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Nachrichten</h1>
          <p>
            {messages.length} {messages.length === 1 ? "Anfrage" : "Anfragen"} · {unread} ungelesen
          </p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      {messages.length === 0 ? (
        <div className="a-card">
          <p className="small-note">Noch keine Anfragen.</p>
        </div>
      ) : (
        <div className="msg-list">
          {messages.map((message) => (
            <div className="msg-card" key={message.id}>
              <div className="msg-card__top">
                {message.read ? (
                  <span className="badge-status">Gelesen</span>
                ) : (
                  <span className="badge-status badge-status--on">Neu</span>
                )}
                <Link className="msg-card__name" href={`/admin/nachrichten/${message.id}`}>
                  {message.name}
                </Link>
              </div>

              <span className="msg-card__meta">
                {message.email} · {formatDateTime(message.createdAt)}
              </span>

              <Link className="msg-card__preview" href={`/admin/nachrichten/${message.id}`}>
                {preview(message.message)}
              </Link>

              <div className="msg-card__actions">
                <Link className="a-btn a-btn--sm" href={`/admin/nachrichten/${message.id}`}>
                  Öffnen
                </Link>
                <form action={toggleMessageAction}>
                  <input type="hidden" name="csrf" value={session.csrfToken} />
                  <input type="hidden" name="id" value={message.id} />
                  <input type="hidden" name="back" value="/admin/nachrichten" />
                  <button className="a-btn a-btn--sm" type="submit">
                    {message.read ? "Ungelesen" : "Gelesen"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
