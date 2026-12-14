"use client";

import { useEffect, useState } from "react";

const KEY = "rs_install_hint";

type Device = "ios" | "android";

export function InstallHint() {
  const [device, setDevice] = useState<Device | null>(null);

  useEffect(() => {
    const ua = navigator.userAgent;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;

    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const current: Device | null = ios ? "ios" : android ? "android" : null;

    function open() {
      if (current) setDevice(current);
    }
    window.addEventListener("rs-install-hint", open);

    if (standalone || !current) {
      return () => window.removeEventListener("rs-install-hint", open);
    }

    try {
      if (localStorage.getItem(KEY) !== "1") setDevice(current);
    } catch {
      setDevice(current);
    }
    return () => window.removeEventListener("rs-install-hint", open);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setDevice(null);
  }

  if (!device) return null;

  return (
    <div className="install-hint">
      <div className="install-hint__card" role="dialog" aria-labelledby="install-hint-title">
        <button type="button" className="install-hint__close" onClick={dismiss} aria-label="Schließen">
          ×
        </button>
        <h2 id="install-hint-title">Verwaltung als App installieren</h2>
        <p className="small-note">Dann kommen die Meldungen bei neuen Anfragen aufs Handy.</p>

        {device === "ios" ? (
          <ol className="install-hint__steps">
            <li>
              Diese Seite in <strong>Safari</strong> öffnen: rsnetz.info/admin
            </li>
            <li>
              Unten auf <strong>Teilen</strong> tippen (Viereck mit Pfeil nach oben).
            </li>
            <li>
              <strong>Zum Home-Bildschirm</strong> wählen, dann <strong>Hinzufügen</strong>.
            </li>
            <li>Die App über das neue Symbol öffnen und anmelden.</li>
            <li>
              In <strong>Einstellungen</strong> bei Push auf <strong>Aktivieren</strong> tippen und{" "}
              <strong>Erlauben</strong> bestätigen.
            </li>
          </ol>
        ) : (
          <ol className="install-hint__steps">
            <li>
              Diese Seite in <strong>Chrome</strong> öffnen: rsnetz.info/admin
            </li>
            <li>
              Oben rechts auf die <strong>drei Punkte</strong> tippen.
            </li>
            <li>
              <strong>App installieren</strong> oder <strong>Zum Startbildschirm hinzufügen</strong> wählen.
            </li>
            <li>Die App über das neue Symbol öffnen und anmelden.</li>
            <li>
              In <strong>Einstellungen</strong> bei Push auf <strong>Aktivieren</strong> tippen und{" "}
              <strong>Erlauben</strong> bestätigen.
            </li>
          </ol>
        )}

        <button className="a-btn a-btn--primary" type="button" onClick={dismiss} style={{ width: "100%" }}>
          Verstanden
        </button>
      </div>
    </div>
  );
}
