"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

const KEY = "rs-consent";

type Consent = { necessary: true; analytics: boolean; ts: string };

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
    const open = () => {
      setSettings(true);
      setVisible(true);
    };
    window.addEventListener("rs-cookie-settings", open);
    return () => window.removeEventListener("rs-cookie-settings", open);
  }, []);

  const save = (value: boolean) => {
    const consent: Consent = { necessary: true, analytics: value, ts: new Date().toISOString() };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(consent));
    } catch {
      /* Speichern nicht möglich */
    }
    setVisible(false);
    setSettings(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="cookie-banner fixed inset-x-0 bottom-0 z-[80] p-4 sm:p-6"
    >
      <div className="mx-auto max-w-3xl border border-mist bg-steel/95 p-5 shadow-[0_-12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-accent/40 bg-accent-dim text-accent">
            <Icon name="shield-check" size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="cookie-title" className="font-display text-lg font-semibold uppercase tracking-wide text-bone">
              Datenschutz &amp; Cookies
            </h2>
            <p className="mt-2 text-sm font-light leading-relaxed text-ash">
              Wir nutzen nur technisch notwendige Cookies, damit die Website funktioniert. Optionale Analyse-Cookies
              setzen wir erst nach Ihrer Einwilligung. Details in unserer{" "}
              <a className="font-medium text-accent underline-offset-2 hover:underline" href="/datenschutz">
                Datenschutzerklärung
              </a>
              .
            </p>

            {settings ? (
              <div className="mt-4 space-y-3 border border-mist bg-void/50 p-3">
                <label className="flex items-start gap-3 text-xs text-ash">
                  <input type="checkbox" checked disabled className="mt-0.5 h-4 w-4 accent-accent" />
                  <span>
                    <span className="block font-medium text-bone">Notwendig</span>
                    Session und Einwilligung. Immer aktiv.
                  </span>
                </label>
                <label className="flex items-start gap-3 text-xs text-ash">
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(event) => setAnalytics(event.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-accent"
                  />
                  <span>
                    <span className="block font-medium text-bone">Analyse</span>
                    Derzeit nicht im Einsatz.
                  </span>
                </label>
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => save(true)}
                className="btn-arrow inline-flex items-center justify-center bg-accent px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-wide text-void hover:bg-accent-l"
              >
                Alle akzeptieren
              </button>
              <button
                type="button"
                onClick={() => save(false)}
                className="inline-flex items-center justify-center border border-mist px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-wide text-bone transition-colors hover:border-accent hover:text-accent"
              >
                Nur notwendige
              </button>
              <button
                type="button"
                aria-expanded={settings}
                onClick={() => (settings ? save(analytics) : setSettings(true))}
                className="inline-flex items-center justify-center px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-wide text-ash transition-colors hover:text-bone"
              >
                {settings ? "Auswahl speichern" : "Einstellungen"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
