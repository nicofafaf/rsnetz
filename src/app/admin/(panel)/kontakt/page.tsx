import { requireSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { saveContactAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string }> };

export default async function ContactSettingsPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok } = await searchParams;
  const { contact } = await getSettings();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Kontakt</h1>
          <p>Diese Daten stehen im Kopfbereich, in der Fußzeile und auf der Kontaktseite.</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      <form action={saveContactAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <div className="a-card">
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="company">Firma</label>
              <input id="company" name="company" type="text" defaultValue={contact.company} />
            </div>
            <div className="a-field">
              <label htmlFor="owner">Inhaber</label>
              <input id="owner" name="owner" type="text" defaultValue={contact.owner} />
            </div>
            <div className="a-field">
              <label htmlFor="phone">Telefon</label>
              <input id="phone" name="phone" type="tel" defaultValue={contact.phone} />
            </div>
            <div className="a-field">
              <label htmlFor="phoneRaw">Telefon für Wähl-Link</label>
              <input id="phoneRaw" name="phoneRaw" type="tel" defaultValue={contact.phoneRaw} />
            </div>
            <div className="a-field">
              <label htmlFor="email">E-Mail</label>
              <input id="email" name="email" type="email" defaultValue={contact.email} />
            </div>
            <div className="a-field">
              <label htmlFor="street">Straße und Hausnummer</label>
              <input id="street" name="street" type="text" defaultValue={contact.street} />
            </div>
            <div className="a-field">
              <label htmlFor="zip">Postleitzahl</label>
              <input id="zip" name="zip" type="text" defaultValue={contact.zip} />
            </div>
            <div className="a-field">
              <label htmlFor="city">Ort</label>
              <input id="city" name="city" type="text" defaultValue={contact.city} />
            </div>
            <div className="a-field">
              <label htmlFor="hours">Öffnungszeiten</label>
              <input id="hours" name="hours" type="text" defaultValue={contact.hours} />
            </div>
            <div className="a-field">
              <label htmlFor="hoursNote">Hinweis Erreichbarkeit</label>
              <input id="hoursNote" name="hoursNote" type="text" defaultValue={contact.hoursNote} />
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Speichern
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
