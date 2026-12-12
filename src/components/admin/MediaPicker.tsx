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
      </div>
      {current ? (
        <div className="preview-box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaSrc(current.filename)} alt={current.alt} />
        </div>
      ) : null}
      <div className="a-field">
        <label htmlFor="imageId">Aus Bibliothek</label>
        <select id="imageId" name="imageId" defaultValue={selected ?? "__none__"}>
          <option value="__none__">Kein Bild</option>
          {media.map((item) => (
            <option key={item.id} value={item.id}>
              {item.alt || item.originalName}
            </option>
          ))}
        </select>
      </div>
      <div className="a-grid-2">
        <div className="a-field">
          <label htmlFor="imageFile">Neues Bild hochladen</label>
          <input id="imageFile" name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
        </div>
        <div className="a-field">
          <label htmlFor="imageAlt">Alt-Text</label>
          <input id="imageAlt" name="imageAlt" type="text" />
        </div>
      </div>
    </div>
  );
}
