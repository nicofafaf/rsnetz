import Link from "next/link";
import { redirect } from "next/navigation";
import { adminExists } from "@/lib/auth";
import { setupAction } from "../../actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Einrichten", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ fehler?: string }> };

export default async function SetupPage({ searchParams }: Props) {
  if (await adminExists()) redirect("/admin/login");
  const { fehler } = await searchParams;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">RS Netzmontagen</div>
        <h1>Einrichten</h1>
        <p className="sub">Einmalig den Zugang für die Verwaltung anlegen.</p>

        {fehler ? <div className="notice notice--error">{fehler}</div> : null}

        <form action={setupAction}>
          <div className="a-field">
            <label htmlFor="email">E-Mail</label>
            <input id="email" name="email" type="email" required autoComplete="username" autoFocus />
          </div>
          <div className="a-field">
            <label htmlFor="password">Passwort</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
            />
            <small>Mindestens 10 Zeichen, Buchstaben und Zahlen.</small>
          </div>
          <div className="a-field">
            <label htmlFor="password2">Passwort wiederholen</label>
            <input id="password2" name="password2" type="password" required minLength={10} autoComplete="new-password" />
          </div>
          <button className="a-btn a-btn--primary" type="submit" style={{ width: "100%", minHeight: 44 }}>
            Zugang anlegen
          </button>
        </form>

        <div className="auth-foot">
          <span>Zugang vorhanden?</span>
          <Link className="a-link" href="/admin/login">
            Anmelden
          </Link>
        </div>
      </div>
    </div>
  );
}
