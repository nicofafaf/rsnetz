import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { toggleMessageAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string }> };

export default async function MessagesPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok } = await searchParams;
  const messages = await prisma.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Nachrichten</h1>
          <p>{messages.filter((message) => !message.read).length} ungelesen</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      {messages.length === 0 ? (
        <div className="a-card">
          <p className="small-note">Noch keine Anfragen.</p>
        </div>
      ) : (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Status</th>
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
                    {message.read ? (
                      <span className="badge-status">Gelesen</span>
                    ) : (
                      <span className="badge-status badge-status--on">Neu</span>
                    )}
                  </td>
                  <td>
                    <Link className="strong" href={`/admin/nachrichten/${message.id}`}>
                      {message.name}
                    </Link>
                  </td>
                  <td className="muted">{message.email}</td>
                  <td className="muted">{formatDateTime(message.createdAt)}</td>
                  <td>
                    <div className="row-actions">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
