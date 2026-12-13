"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import { passkeyRegisterOptions, passkeyRegisterVerify } from "@/app/admin/passkey-actions";

function guessDevice(): string {
  const agent = navigator.userAgent;
  if (/iPhone/i.test(agent)) return "iPhone";
  if (/iPad/i.test(agent)) return "iPad";
  if (/Android/i.test(agent)) return "Android-Handy";
  if (/Macintosh/i.test(agent)) return "Mac";
  if (/Windows/i.test(agent)) return "Windows-PC";
  return "Dieses Gerät";
}

export function PasskeyManager() {
  const router = useRouter();
  const [supported, setSupported] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setSupported(typeof window.PublicKeyCredential !== "undefined");
    setName(guessDevice());
  }, []);

  async function add() {
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      const options = await passkeyRegisterOptions();
      if (options.error || !options.options) {
        setError(options.error ?? "Passkey wird hier nicht unterstützt.");
        return;
      }
      const response = await startRegistration({ optionsJSON: options.options });
      const result = await passkeyRegisterVerify(response, options.options.challenge, name);
      if (result.error) {
        setError(result.error);
        return;
      }
      setDone(true);
      router.refresh();
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      const message = error instanceof Error ? error.message : "";
      if (name === "NotAllowedError" || /cancel|abort|not allowed/i.test(message)) {
        setError("Der Vorgang wurde abgebrochen oder ist nicht erlaubt.");
      } else {
        setError(`Passkey fehlgeschlagen: ${message || "unbekannter Fehler"}`);
      }
    } finally {
      setBusy(false);
    }
  }

  if (!supported) {
    return <p className="small-note">Dieses Gerät unterstützt keine Passkeys. Das Passwort funktioniert weiter.</p>;
  }

  return (
    <div className="passkey-add">
      <div className="a-field">
        <label htmlFor="passkeyName">Name für dieses Gerät</label>
        <input
          id="passkeyName"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="z. B. iPhone von Ramiz"
          maxLength={60}
        />
      </div>
      <div className="a-actions">
        <button type="button" className="a-btn a-btn--primary" onClick={add} disabled={busy}>
          {busy ? "Wird eingerichtet …" : "Dieses Gerät mit Face ID anmelden"}
        </button>
      </div>
      {done ? <div className="notice">Passkey gespeichert.</div> : null}
      {error ? <div className="notice notice--error">{error}</div> : null}
    </div>
  );
}
