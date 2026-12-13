import type { Media, Service } from "@prisma/client";
import { MediaPicker } from "./MediaPicker";
import { saveServiceAction, deleteServiceAction } from "@/app/admin/actions";

export function ServiceForm({
  service,
  media,
  csrf,
}: {
  service: (Service & { image: Media | null }) | null;
  media: Media[];
  csrf: string;
}) {
  return (
    <>
      <form action={saveServiceAction}>
        <input type="hidden" name="csrf" value={csrf} />
        <input type="hidden" name="id" value={service?.id ?? ""} />

        <div className="a-card">
          <div className="a-card__head">
            <h2>Leistung</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="title">Titel</label>
              <input id="title" name="title" type="text" defaultValue={service?.title ?? ""} required />
            </div>
            <div className="a-field">
              <label htmlFor="slug">Adresse</label>
              <input id="slug" name="slug" type="text" defaultValue={service?.slug ?? ""} placeholder="wird automatisch gesetzt" />
              <small>/leistungen/…</small>
            </div>
            <div className="a-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="excerpt">Kurztext</label>
              <textarea id="excerpt" name="excerpt" rows={2} defaultValue={service?.excerpt ?? ""} />
            </div>
            <div className="a-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="body">Text</label>
              <textarea id="body" name="body" rows={10} defaultValue={service?.body ?? ""} />
              <small>Leerzeile trennt Absätze.</small>
            </div>
            <div className="a-field">
              <label htmlFor="sortOrder">Reihenfolge</label>
              <input id="sortOrder" name="sortOrder" type="number" defaultValue={service?.sortOrder ?? 0} />
            </div>
            <div className="a-field" style={{ justifyContent: "flex-end" }}>
              <label className="a-check">
                <input type="checkbox" name="active" defaultChecked={service ? service.active : true} />
                <span>Anzeigen</span>
              </label>
            </div>
            <div className="a-field">
              <label htmlFor="metaTitle">SEO-Titel</label>
              <input id="metaTitle" name="metaTitle" type="text" defaultValue={service?.metaTitle ?? ""} />
            </div>
            <div className="a-field">
              <label htmlFor="metaDescription">SEO-Beschreibung</label>
              <textarea id="metaDescription" name="metaDescription" rows={2} defaultValue={service?.metaDescription ?? ""} />
            </div>
          </div>
        </div>

        <MediaPicker media={media} selected={service?.imageId ?? null} current={service?.image ?? null} />

        <div className="a-actions a-actions--sticky">
          <button className="a-btn a-btn--primary" type="submit">
            Speichern
          </button>
        </div>
      </form>

      {service ? (
        <form action={deleteServiceAction} style={{ marginTop: 14 }}>
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={service.id} />
          <button className="a-btn a-btn--danger" type="submit">
            Löschen
          </button>
        </form>
      ) : null}
    </>
  );
}
