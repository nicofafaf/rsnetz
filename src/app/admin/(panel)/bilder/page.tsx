import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { mediaSrc } from "@/lib/media-url";
import { formatDate } from "@/lib/format";
import { deleteMediaAction, updateMediaAction, uploadMediaAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function MediaAdminPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;
  const media = await prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Bilder</h1>
          <p>{media.length} Bilder</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}
      {fehler ? <div className="notice notice--error">{fehler}</div> : null}

      <div className="a-card">
        <div className="a-card__head">
          <h2>Hochladen</h2>
        </div>
        <form action={uploadMediaAction}>
          <input type="hidden" name="csrf" value={session.csrfToken} />
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="files">Dateien</label>
              <input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" />
              <small>JPEG, PNG, WebP oder AVIF, maximal 15 MB je Bild.</small>
            </div>
            <div className="a-field">
              <label htmlFor="alt">Alt-Text</label>
              <input id="alt" name="alt" type="text" />
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Hochladen
            </button>
          </div>
        </form>
      </div>

      <div className="media-grid">
        {media.map((item) => (
          <div className="media-item" key={item.id}>
            <div className="media-item__img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaSrc(item.filename)} alt={item.alt} loading="lazy" />
            </div>
            <div className="media-item__body">
              <form action={updateMediaAction}>
                <input type="hidden" name="csrf" value={session.csrfToken} />
                <input type="hidden" name="id" value={item.id} />
                <div className="a-field">
                  <label htmlFor={`alt-${item.id}`}>Alt-Text</label>
                  <input id={`alt-${item.id}`} name="alt" type="text" defaultValue={item.alt} />
                </div>
                <div className="a-field">
                  <label htmlFor={`file-${item.id}`}>Ersetzen</label>
                  <input id={`file-${item.id}`} name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
                </div>
                <div className="media-item__actions">
                  <button className="a-btn a-btn--sm" type="submit">
                    Speichern
                  </button>
                </div>
              </form>
              <form action={deleteMediaAction}>
                <input type="hidden" name="csrf" value={session.csrfToken} />
                <input type="hidden" name="id" value={item.id} />
                <button className="a-btn a-btn--sm a-btn--danger" type="submit">
                  Löschen
                </button>
              </form>
              <span className="media-item__meta">
                {item.width} × {item.height} · {Math.round(item.size / 1024)} KB · {formatDate(item.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
