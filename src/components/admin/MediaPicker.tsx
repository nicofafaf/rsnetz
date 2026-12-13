import type { Media } from "@prisma/client";
import { mediaSrc } from "@/lib/media-url";

export function MediaPicker({
  media,
  selected,
  current,
}: {
  media: Media[];
  selected: string | null;
  current?: Media | null;
}) {
  return (
    <div className="a-card">
      <div className="a-card__head">
        <h2>Bild</h2>
        <span className="small-note">{media.length} Bilder in der Bibliothek</span>
      </div>

      {media.length ? (
        <div className="a-picker" role="radiogroup" aria-label="Bild auswählen">
          <label className="a-pick">
            <input type="radio" name="imageId" value="__none__" defaultChecked={!selected} />
            <span className="a-pick__img a-pick__img--empty">Kein Bild</span>
            <span className="a-pick__label">Ohne Bild</span>
          </label>
          {media.map((item) => (
            <label className="a-pick" key={item.id}>
              <input type="radio" name="imageId" value={item.id} defaultChecked={selected === item.id} />
              <span className="a-pick__img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaSrc(item.filename)} alt={item.alt} loading="lazy" />
              </span>
              <span className="a-pick__label">{item.alt || item.originalName}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="note">Noch keine Bilder vorhanden. Lade unten eines hoch.</p>
      )}

      {current ? (
        <p className="small-note">
          Aktuell: {current.alt || current.originalName} · {current.width} × {current.height}
        </p>
      ) : null}

      <div className="a-grid-2" style={{ marginTop: 14 }}>
        <div className="a-field">
          <label htmlFor="imageFile">Neues Bild hochladen</label>
          <input id="imageFile" name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
          <small>Lädt beim Speichern mit hoch und wird danach ausgewählt.</small>
        </div>
        <div className="a-field">
          <label htmlFor="imageAlt">Alt-Text für das neue Bild</label>
          <input id="imageAlt" name="imageAlt" type="text" placeholder="kurz beschreiben, was zu sehen ist" />
        </div>
      </div>
    </div>
  );
}
