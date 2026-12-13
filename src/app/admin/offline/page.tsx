import "../admin.css";

export const dynamic = "force-static";

export const metadata = {
  title: "Keine Verbindung",
  robots: { index: false, follow: false },
};

const LINKS = [
  { href: "/admin", label: "Übersicht" },
  { href: "/admin/nachrichten", label: "Nachrichten" },
  { href: "/admin/bilder", label: "Bilder" },
  { href: "/admin/leistungen", label: "Leistungen" },
  { href: "/admin/referenzen", label: "Referenzen" },
];

export default function OfflinePage() {
  return (
    <div className="admin-body">
      <div className="offline-page">
        <div className="offline-card">
          <span className="offline-mark">RS NETZMONTAGEN</span>
          <h1>Keine Verbindung</h1>
          <p>
            Die Verwaltung braucht Internet. Prüfe dein Netz. Sobald die Verbindung zurück ist, laden die Daten
            wieder.
          </p>
          <a className="a-btn a-btn--primary offline-retry" href="/admin">
            Erneut versuchen
          </a>
          <nav className="offline-links" aria-label="Bereiche">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
