import { requireSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { importBackupAction, saveAccountAction, saveSeoAction, saveSmtpAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; fehler?: string }> };

export default async function SettingsPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, fehler } = await searchParams;
  const { seo, smtp } = await getSettings();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Einstellungen</h1>
          <p>Zugang, Suche, E-Mail, Backup</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}
      {fehler ? <div className="notice notice--error">{fehler}</div> : null}

      <form action={saveAccountAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <div className="a-card">
          <div className="a-card__head">
            <h2>Zugang</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="email">E-Mail</label>
              <input id="email" name="email" type="email" defaultValue={session.email} autoComplete="username" />
            </div>
            <div className="a-field">
              <label htmlFor="password">Neues Passwort</label>
              <input id="password" name="password" type="password" minLength={10} autoComplete="new-password" />
              <small>Leer lassen, wenn es bleibt.</small>
            </div>
            <div className="a-field">
              <label htmlFor="password2">Passwort wiederholen</label>
              <input id="password2" name="password2" type="password" minLength={10} autoComplete="new-password" />
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Speichern
            </button>
          </div>
        </div>
      </form>

      <form action={saveSeoAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <div className="a-card">
          <div className="a-card__head">
            <h2>Suchmaschinen</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="googleVerification">Google-Verifizierung</label>
              <input id="googleVerification" name="googleVerification" type="text" defaultValue={seo.googleVerification} />
              <small>Inhalt aus dem Meta-Tag google-site-verification.</small>
            </div>
            <div className="a-field">
              <label htmlFor="bingVerification">Bing-Verifizierung</label>
              <input id="bingVerification" name="bingVerification" type="text" defaultValue={seo.bingVerification} />
              <small>Inhalt aus dem Meta-Tag msvalidate.01.</small>
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Speichern
            </button>
          </div>
        </div>
      </form>

      <form action={saveSmtpAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <div className="a-card">
          <div className="a-card__head">
            <h2>E-Mail-Versand (SMTP)</h2>
          </div>
          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="host">Server</label>
              <input id="host" name="host" type="text" defaultValue={smtp.host} placeholder="smtp.example.com" />
            </div>
            <div className="a-field">
              <label htmlFor="port">Port</label>
              <input id="port" name="port" type="number" defaultValue={smtp.port} />
            </div>
            <div className="a-field">
              <label htmlFor="user">Benutzer</label>
              <input id="user" name="user" type="text" defaultValue={smtp.user} autoComplete="off" />
            </div>
            <div className="a-field">
              <label htmlFor="pass">Passwort</label>
              <input id="pass" name="pass" type="password" defaultValue={smtp.pass} autoComplete="new-password" />
            </div>
            <div className="a-field">
              <label htmlFor="from">Absender</label>
              <input id="from" name="from" type="text" defaultValue={smtp.from} placeholder="website@rsnetz.info" />
            </div>
            <div className="a-field">
              <label htmlFor="to">Empfänger</label>
              <input id="to" name="to" type="email" defaultValue={smtp.to} placeholder="ramiz.selmani@gmx.de" />
            </div>
            <div className="a-field" style={{ justifyContent: "flex-end" }}>
              <label className="a-check">
                <input type="checkbox" name="secure" defaultChecked={smtp.secure} />
                <span>Verschlüsselt (Port 465)</span>
              </label>
            </div>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--primary" type="submit">
              Speichern
            </button>
          </div>
        </div>
      </form>

      <div className="a-card">
        <div className="a-card__head">
          <h2>Backup</h2>
        </div>
        <div className="split-actions">
          <a className="a-btn" href="/admin/backup">
            Export (JSON)
          </a>
        </div>
        <form action={importBackupAction} style={{ marginTop: 16 }}>
          <input type="hidden" name="csrf" value={session.csrfToken} />
          <div className="a-field">
            <label htmlFor="backup">Import (JSON)</label>
            <input id="backup" name="backup" type="file" accept="application/json,.json" />
            <small>Ersetzt Texte, Leistungen, Referenzen, Bilder und Einstellungen.</small>
          </div>
          <div className="a-actions">
            <button className="a-btn a-btn--danger" type="submit">
              Importieren
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
