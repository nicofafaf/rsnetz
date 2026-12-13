import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { mediaSrc } from "@/lib/media-url";
import { usageFromDesign } from "@/lib/media";
import { formatDate } from "@/lib/format";
import { deleteMediaAction, updateMediaAction } from "@/app/admin/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function MediaAdminPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;

  const [media, services, references, designRow] = await Promise.all([
    prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
    prisma.service.findMany({ where: { imageId: { not: null } }, select: { imageId: true, title: true } }),
    prisma.reference.findMany({ where: { imageId: { not: null } }, select: { imageId: true, project: true } }),
    prisma.setting.findUnique({ where: { key: "design" } }),
  ]);

  const usage = new Map<string, string[]>();
  const add = (id: string | null, label: string) => {
    if (!id) return;
    usage.set(id, [...(usage.get(id) ?? []), label]);
  };
  services.forEach((item) => add(item.imageId, `Leistung „${item.title}“`));
  references.forEach((item) => add(item.imageId, `Referenz „${item.project}“`));
  media.forEach((item) => usageFromDesign(designRow?.value, item.id).forEach((label) => add(item.id, label)));

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Bilder</h1>
          <p>
            {media.length} {media.length === 1 ? "Bild" : "Bilder"} in der Bibliothek
          </p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}
      {fehler ? <div className="notice notice--error">{fehler}</div> : null}

      <div className="a-card">
        <div className="a-card__head">
          <h2>Bilder hochladen</h2>
          <span className="small-note">Wird automatisch auf 2400 px verkleinert und als WebP gespeichert.</span>
        </div>
        <MediaUploader csrf={session.csrfToken} />
      </div>

      <div className="media-grid">
        {media.map((item) => {
          const used = usage.get(item.id) ?? [];
          return (
            <div className="media-item" key={item.id}>
              <a className="media-item__img" href={mediaSrc(item.filename)} target="_blank" rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaSrc(item.filename)} alt={item.alt} loading="lazy" />
              </a>
              <div className="media-item__body">
                <span className="media-item__name" title={item.originalName}>
                  {item.originalName}
                </span>

                <form action={updateMediaAction}>
                  <input type="hidden" name="csrf" value={session.csrfToken} />
                  <input type="hidden" name="id" value={item.id} />
                  <div className="a-field">
                    <label htmlFor={`alt-${item.id}`}>Alt-Text</label>
                    <input id={`alt-${item.id}`} name="alt" type="text" defaultValue={item.alt} />
                  </div>
                  <div className="a-field">
                    <label htmlFor={`file-${item.id}`}>Bild ersetzen</label>
                    <input
                      id={`file-${item.id}`}
                      name="file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                    />
                  </div>
                  <div className="media-item__actions">
                    <button className="a-btn a-btn--sm" type="submit">
                      Speichern
                    </button>
                  </div>
                </form>

                <span className="media-item__meta">
                  {item.width} × {item.height} · {Math.round(item.size / 1024)} KB · {formatDate(item.createdAt)}
                </span>

                {used.length ? (
                  <span className="media-item__usage">Wird verwendet: {used.join(", ")}</span>
                ) : (
                  <form action={deleteMediaAction}>
                    <input type="hidden" name="csrf" value={session.csrfToken} />
                    <input type="hidden" name="id" value={item.id} />
                    <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                      Löschen
                    </button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
