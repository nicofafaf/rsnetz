import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import {
  purgeMediaAction,
  purgeMessageAction,
  purgeReferenceAction,
  purgeServiceAction,
  restoreMediaAction,
  restoreMessageAction,
  restoreReferenceAction,
  restoreServiceAction,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function TrashPage() {
  const session = await requireSession();

  const [services, references, media, messages] = await Promise.all([
    prisma.service.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
    prisma.reference.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
    prisma.media.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
    prisma.contactMessage.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
  ]);

  const total = services.length + references.length + media.length + messages.length;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Papierkorb</h1>
          <p>{total} Einträge</p>
        </div>
      </div>

      {total === 0 ? (
        <div className="a-card">
          <p className="small-note">Der Papierkorb ist leer.</p>
        </div>
      ) : null}

      {services.length > 0 ? (
        <div className="trash-group">
          <div className="a-card__head">
            <h2>Leistungen</h2>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Titel</th>
                  <th>Gelöscht</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td>{service.title}</td>
                    <td className="muted">{service.deletedAt ? formatDateTime(service.deletedAt) : ""}</td>
                    <td>
                      <div className="row-actions">
                        <form action={restoreServiceAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={service.id} />
                          <button className="a-btn a-btn--sm" type="submit">
                            Wiederherstellen
                          </button>
                        </form>
                        <form action={purgeServiceAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={service.id} />
                          <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                            Endgültig löschen
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {references.length > 0 ? (
        <div className="trash-group">
          <div className="a-card__head">
            <h2>Referenzen</h2>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Projekt</th>
                  <th>Gelöscht</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {references.map((reference) => (
                  <tr key={reference.id}>
                    <td>{reference.project}</td>
                    <td className="muted">{reference.deletedAt ? formatDateTime(reference.deletedAt) : ""}</td>
                    <td>
                      <div className="row-actions">
                        <form action={restoreReferenceAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={reference.id} />
                          <button className="a-btn a-btn--sm" type="submit">
                            Wiederherstellen
                          </button>
                        </form>
                        <form action={purgeReferenceAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={reference.id} />
                          <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                            Endgültig löschen
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {media.length > 0 ? (
        <div className="trash-group">
          <div className="a-card__head">
            <h2>Bilder</h2>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Datei</th>
                  <th>Gelöscht</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {media.map((item) => (
                  <tr key={item.id}>
                    <td>{item.alt || item.originalName}</td>
                    <td className="muted">{item.deletedAt ? formatDateTime(item.deletedAt) : ""}</td>
                    <td>
                      <div className="row-actions">
                        <form action={restoreMediaAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={item.id} />
                          <button className="a-btn a-btn--sm" type="submit">
                            Wiederherstellen
                          </button>
                        </form>
                        <form action={purgeMediaAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={item.id} />
                          <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                            Endgültig löschen
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {messages.length > 0 ? (
        <div className="trash-group">
          <div className="a-card__head">
            <h2>Nachrichten</h2>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Gelöscht</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message.id}>
                    <td>{message.name}</td>
                    <td className="muted">{message.deletedAt ? formatDateTime(message.deletedAt) : ""}</td>
                    <td>
                      <div className="row-actions">
                        <form action={restoreMessageAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={message.id} />
                          <button className="a-btn a-btn--sm" type="submit">
                            Wiederherstellen
                          </button>
                        </form>
                        <form action={purgeMessageAction}>
                          <input type="hidden" name="csrf" value={session.csrfToken} />
                          <input type="hidden" name="id" value={message.id} />
                          <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                            Endgültig löschen
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <p className="small-note" style={{ marginTop: 20 }}>
        <Link className="a-link" href="/admin">
          Zur Übersicht
        </Link>
      </p>
    </>
  );
}
