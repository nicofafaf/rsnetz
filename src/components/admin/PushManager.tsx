"use client";

import { useEffect, useState } from "react";

type Status = "loading" | "unsupported" | "denied" | "disabled" | "enabled" | "error";

export function PushManager() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");
  const [iosInBrowser, setIosInBrowser] = useState(false);

  useEffect(() => {
    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    setIosInBrowser(ios && !standalone);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        if (!cancelled) setStatus("unsupported");
        return;
      }
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (cancelled) return;
        if (Notification.permission === "denied") setStatus("denied");
        else if (sub) setStatus("enabled");
        else setStatus("disabled");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        return;
      }
      const keyRes = await fetch("/api/push/vapid-public-key", { credentials: "include" });
      if (!keyRes.ok) throw new Error("Schlüssel konnte nicht geladen werden.");
      const { publicKey } = await keyRes.json();
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      const json = sub.toJSON();
      const save = await fetch("/api/push/subscribe", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          userAgent: navigator.userAgent,
        }),
      });
      if (!save.ok) throw new Error("Speichern fehlgeschlagen.");
      setStatus("enabled");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Aktivieren fehlgeschlagen.");
    }
  }

  async function disable() {
    setMessage("");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setStatus("disabled");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Deaktivieren fehlgeschlagen.");
    }
  }

  const label: Record<Status, string> = {
    loading: "Prüfe…",
    unsupported: "Nicht unterstützt",
    denied: "Blockiert",
    disabled: "Aus",
    enabled: "An",
    error: "Fehler",
  };

  return (
    <div className="a-card">
      <div className="a-card__head">
        <h2>Push-Benachrichtigungen</h2>
        <span className="small-note">Neue Anfragen auf dem Handy</span>
      </div>
      <p className="small-note">
        Status: <strong>{label[status]}</strong>. Auf dem iPhone funktioniert das nur, wenn die Verwaltung über „Zum Home-Bildschirm" installiert ist (iOS 16.4 oder neuer).
      </p>
      {message ? <div className="notice notice--error">{message}</div> : null}
      <div className="a-actions">
        {status === "disabled" || status === "error" ? (
          <button className="a-btn a-btn--primary" type="button" onClick={enable}>
            Aktivieren
          </button>
        ) : null}
        {status === "enabled" ? (
          <button className="a-btn a-btn--danger" type="button" onClick={disable}>
            Deaktivieren
          </button>
        ) : null}
      </div>
      {status === "denied" ? (
        <small className="small-note">Benachrichtigungen sind im Browser blockiert. Bitte in den Einstellungen des Browsers/Geräts erlauben.</small>
      ) : null}
      {status === "unsupported" ? (
        <small className="small-note">
          {iosInBrowser
            ? "In Safari geht das nicht. Bitte die Verwaltung zuerst zum Home-Bildschirm hinzufügen und über das neue Symbol öffnen."
            : "Dieser Browser unterstützt keine Push-Benachrichtigungen."}
        </small>
      ) : null}
      {iosInBrowser ? (
        <div className="a-actions">
          <button
            className="a-btn a-btn--sm"
            type="button"
            onClick={() => window.dispatchEvent(new Event("rs-install-hint"))}
          >
            Anleitung anzeigen
          </button>
        </div>
      ) : null}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}