import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { mediaSrc } from "@/lib/media-url";
import { resetDesignAction, saveDesignAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function DesignPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;
  const { design } = await getSettings();
  const media = await prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  const hero = media.find((item) => item.id === design.heroImageId) ?? null;
  const logo = media.find((item) => item.id === design.logoId) ?? null;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Design</h1>
          <p>Akzentfarbe, Schriftgröße, Hero-Bild, Logo</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}
      {fehler ? <div className="notice notice--error">{fehler}</div> : null}

      <form action={saveDesignAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />

        <div className="a-card">
          <div className="a-card__head">
            <h2>Farben und Schrift</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="accent">Akzentfarbe</label>
              <div className="split-actions">
                <input id="accent" name="accent" type="color" defaultValue={design.accent} style={{ width: 64, padding: 2 }} />
                <span className="small-note">{design.accent}</span>
              </div>
            </div>
            <div className="a-field">
              <label htmlFor="fontSize">Schriftgröße</label>
              <select id="fontSize" name="fontSize" defaultValue={design.fontSize}>
                {[15, 16, 17, 18, 19, 20].map((size) => (
                  <option key={size} value={size}>
                    {size} px
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="a-grid-2">
          <div className="a-card">
            <div className="a-card__head">
              <h2>Hero-Bild</h2>
            </div>
            {hero ? (
              <div className="preview-box">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaSrc(hero.filename)} alt={hero.alt} />
              </div>
            ) : null}
            <div className="a-field">
              <label htmlFor="heroImageId">Bild</label>
              <select id="heroImageId" name="heroImageId" defaultValue={design.heroImageId ?? "__none__"}>
                <option value="__none__">Kein Bild</option>
                {media.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.alt || item.originalName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card__head">
              <h2>Logo</h2>
            </div>
            {logo ? (
              <div className="preview-box">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaSrc(logo.filename)} alt={logo.alt} />
              </div>
            ) : null}
            <div className="a-field">
              <label htmlFor="logoId">Bild</label>
              <select id="logoId" name="logoId" defaultValue={design.logoId ?? "__none__"}>
                <option value="__none__">Kein Logo</option>
                {media.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.alt || item.originalName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="a-actions">
          <button className="a-btn a-btn--primary" type="submit">
            Speichern
          </button>
        </div>
      </form>

      <form action={resetDesignAction} style={{ marginTop: 14 }}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <button className="a-btn" type="submit">
          Standard wiederherstellen
        </button>
      </form>
    </>
  );
}
