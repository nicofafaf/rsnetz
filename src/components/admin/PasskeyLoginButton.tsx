"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { startAuthentication } from "@simplewebauthn/browser";
import { passkeyLoginOptions, passkeyLoginVerify } from "@/app/admin/passkey-actions";

export function PasskeyLoginButton() {
  const router = useRouter();
  const [supported, setSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ok =
      typeof window !== "undefined" &&
      typeof window.PublicKeyCredential !== "undefined" &&
      typeof navigator.credentials?.get === "function";
    setSupported(ok);
  }, []);

  if (!supported) return null;

  async function login() {
    setBusy(true);
    setError(null);
    try {
      const options = await passkeyLoginOptions();
      if (options.error || !options.options) {
        setError(options.error ?? "Passkey wird von diesem Gerät nicht unterstützt.");
        return;
      }
      const response = await startAuthentication({ optionsJSON: options.options });
      const result = await passkeyLoginVerify(response, options.options.challenge);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Die Anmeldung wurde abgebrochen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="passkey-login">
      <button type="button" className="a-btn a-btn--primary" onClick={login} disabled={busy}>
        {busy ? "Wird geprüft …" : "Mit Face ID oder Fingerabdruck anmelden"}
      </button>
      {error ? <div className="notice notice--error">{error}</div> : null}
      <div className="passkey-sep">
        <span>oder mit Passwort</span>
      </div>
    </div>
  );
}
