import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { deleteServiceAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function ServicesAdminPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;
  const services = await prisma.service.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Leistungen</h1>
          <p>{services.length} Einträge</p>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn a-btn--accent" href="/admin/leistungen/neu">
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
              <th>Titel</th>
              <th>Adresse</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
                <td className="muted">{service.sortOrder}</td>
                <td>
                  <Link className="strong" href={`/admin/leistungen/${service.id}`}>
                    {service.title}
                  </Link>
                </td>
                <td className="muted">/leistungen/{service.slug}</td>
                <td>
                  <span className={`badge-status ${service.active ? "badge-status--on" : "badge-status--off"}`}>
                    {service.active ? "An" : "Aus"}
                  </span>
                </td>
                <td>
                  <div className="row-actions">
                    <Link className="a-btn a-btn--sm" href={`/admin/leistungen/${service.id}`}>
                      Bearbeiten
                    </Link>
                    <form action={deleteServiceAction}>
                      <input type="hidden" name="csrf" value={session.csrfToken} />
                      <input type="hidden" name="id" value={service.id} />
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
