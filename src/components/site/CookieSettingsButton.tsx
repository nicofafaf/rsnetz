"use client";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="transition-colors hover:text-bone"
      onClick={() => window.dispatchEvent(new CustomEvent("rs-cookie-settings"))}
    >
      Cookie-Einstellungen
    </button>
  );
}
