"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  {
    label: "Übersicht",
    items: [{ href: "/admin", label: "Übersicht" }],
  },
  {
    label: "Inhalte",
    items: [
      { href: "/admin/texte", label: "Texte" },
      { href: "/admin/leistungen", label: "Leistungen" },
      { href: "/admin/referenzen", label: "Referenzen" },
      { href: "/admin/bilder", label: "Bilder" },
    ],
  },
  {
    label: "Anfragen",
    items: [{ href: "/admin/nachrichten", label: "Nachrichten" }],
  },
  {
    label: "Gestaltung",
    items: [
      { href: "/admin/design", label: "Design" },
      { href: "/admin/kontakt", label: "Kontakt" },
      { href: "/admin/einstellungen", label: "Einstellungen" },
    ],
  },
  {
    label: "System",
    items: [{ href: "/admin/papierkorb", label: "Papierkorb" }],
  },
];

export function AdminNav({ unread }: { unread: number }) {
  const pathname = usePathname();

  return (
    <nav className="admin-nav" aria-label="Verwaltung">
      {GROUPS.map((group) => (
        <div key={group.label} style={{ display: "contents" }}>
          <span className="admin-nav__group">{group.label}</span>
          {group.items.map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const showCount = item.href === "/admin/nachrichten" && unread > 0;
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
                <span>{item.label}</span>
                {showCount ? <span className="count">{unread}</span> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
