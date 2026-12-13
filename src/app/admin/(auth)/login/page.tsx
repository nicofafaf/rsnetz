import Link from "next/link";
import { redirect } from "next/navigation";
import { adminExists, getSession } from "@/lib/auth";
import { PasskeyLoginButton } from "@/components/admin/PasskeyLoginButton";
import { loginAction } from "../../actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Anmelden", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ fehler?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  if (!(await adminExists())) redirect("/admin/setup");
  if (await getSession()) redirect("/admin");
  const { fehler } = await searchParams;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">RS Netzmontagen</div>
        <h1>Anmelden</h1>
        <p className="sub">Verwaltung von rsnetz.info</p>

        {fehler ? <div className="notice notice--error">{fehler}</div> : null}

        <PasskeyLoginButton />

        <form action={loginAction}>
          <div className="a-field">
            <label htmlFor="email">E-Mail</label>
            <input id="email" name="email" type="email" required autoComplete="username" autoFocus />
          </div>
          <div className="a-field">
            <label htmlFor="password">Passwort</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <div className="a-field">
            <label className="a-check">
              <input type="checkbox" name="remember" defaultChecked />
              <span>Angemeldet bleiben (30 Tage)</span>
            </label>
          </div>
          <button className="a-btn a-btn--primary" type="submit" style={{ width: "100%", minHeight: 50 }}>
            Anmelden
          </button>
        </form>

        <div className="auth-foot">
          <span>Erster Start?</span>
          <Link className="a-link" href="/admin/setup">
            Einrichten
          </Link>
        </div>
      </div>
    </div>
  );
}
