import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { deleteReferenceAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function ReferencesAdminPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;
  const references = await prisma.reference.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { project: "asc" }],
  });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Referenzen</h1>
          <p>{references.length} Einträge</p>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn a-btn--accent" href="/admin/referenzen/neu">
            Neu
          </Link>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}
      {fehler ? <div className="notice notice--error">{fehler}</div> : null}

      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th>Reihenfolge</th>
              <th>Projekt</th>
              <th>Ort</th>
              <th>Jahr</th>
              <th>Kategorie</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {references.map((reference) => (
              <tr key={reference.id}>
                <td className="muted">{reference.sortOrder}</td>
                <td>
                  <Link className="strong" href={`/admin/referenzen/${reference.id}`}>
                    {reference.project}
                  </Link>
                </td>
                <td className="muted">{reference.location || "–"}</td>
                <td className="muted">{reference.year ?? "–"}</td>
                <td className="muted">{reference.category}</td>
                <td>
                  <div className="row-actions">
                    <Link className="a-btn a-btn--sm" href={`/admin/referenzen/${reference.id}`}>
                      Bearbeiten
                    </Link>
                    <form action={deleteReferenceAction}>
                      <input type="hidden" name="csrf" value={session.csrfToken} />
                      <input type="hidden" name="id" value={reference.id} />
                      <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                        Löschen
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
