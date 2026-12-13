import type { Media, Reference } from "@prisma/client";
import { MediaPicker } from "./MediaPicker";
import { deleteReferenceAction, saveReferenceAction } from "@/app/admin/actions";

export function ReferenceForm({
  reference,
  media,
  csrf,
  categories,
}: {
  reference: (Reference & { image: Media | null }) | null;
  media: Media[];
  csrf: string;
  categories: string[];
}) {
  return (
    <>
      <form action={saveReferenceAction}>
        <input type="hidden" name="csrf" value={csrf} />
        <input type="hidden" name="id" value={reference?.id ?? ""} />

        <div className="a-card">
          <div className="a-card__head">
            <h2>Projekt</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="project">Projekt</label>
              <input id="project" name="project" type="text" defaultValue={reference?.project ?? ""} required />
            </div>
            <div className="a-field">
              <label htmlFor="location">Ort</label>
              <input id="location" name="location" type="text" defaultValue={reference?.location ?? ""} />
            </div>
            <div className="a-field">
              <label htmlFor="year">Jahr</label>
              <input id="year" name="year" type="number" min="1990" max="2100" defaultValue={reference?.year ?? ""} />
            </div>
            <div className="a-field">
              <label htmlFor="category">Kategorie</label>
              <input id="category" name="category" type="text" list="categories" defaultValue={reference?.category ?? ""} />
              <datalist id="categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <div className="a-field">
              <label htmlFor="sortOrder">Reihenfolge</label>
              <input id="sortOrder" name="sortOrder" type="number" defaultValue={reference?.sortOrder ?? 0} />
            </div>
          </div>
        </div>

        <MediaPicker media={media} selected={reference?.imageId ?? null} current={reference?.image ?? null} />

        <div className="a-actions a-actions--sticky">
          <button className="a-btn a-btn--primary" type="submit">
            Speichern
          </button>
        </div>
      </form>

      {reference ? (
        <form action={deleteReferenceAction} style={{ marginTop: 14 }}>
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={reference.id} />
          <button className="a-btn a-btn--danger" type="submit">
            Löschen
          </button>
        </form>
      ) : null}
    </>
  );
}
