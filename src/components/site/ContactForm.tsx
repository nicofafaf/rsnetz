"use client";

import { useActionState, useEffect } from "react";
import { submitContact, type ContactState } from "@/app/(site)/kontakt/actions";
import { Icon } from "@/components/Icon";

const INITIAL: ContactState = { ok: false };

type Props = {
  success: string;
  errorText: string;
  privacy: string;
  timestamp: number;
};

export function ContactForm({ success, errorText, privacy, timestamp }: Props) {
  const [state, action, pending] = useActionState(submitContact, INITIAL);

  useEffect(() => {
    if (state.ok) {
      window.dispatchEvent(
        new CustomEvent("rs-toast", {
          detail: { title: "Anfrage gesendet", description: "Wir melden uns bei Ihnen." },
        })
      );
    }
  }, [state.ok]);

  if (state.ok) {
    return (
      <div className="border border-mist bg-iron/80 p-6 backdrop-blur-sm sm:p-8" role="status">
        <div className="flex items-start gap-3 border border-accent/40 bg-accent-dim p-4">
          <Icon name="circle-check" size={20} className="mt-0.5 shrink-0 text-accent" />
          <p className="text-sm font-light leading-relaxed text-bone">{success}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4 border border-mist bg-iron/80 p-6 backdrop-blur-sm sm:p-8" noValidate>
      <input type="hidden" name="ts" value={timestamp} />
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.errors?.form ? (
        <p className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">{state.errors.form}</p>
      ) : null}
      {state.errors && Object.keys(state.errors).length ? (
        <p className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">{errorText}</p>
      ) : null}

      <label className="block">
        <span className="mb-1.5 block text-[0.65rem] uppercase tracking-wider text-ash">Name und Nachname *</span>
        <input
          placeholder="Vor- und Nachname"
          className="form-input"
          name="name"
          autoComplete="name"
          aria-invalid={!!state.errors?.name}
        />
        {state.errors?.name ? <span className="mt-1 block text-xs text-red-300">{state.errors.name}</span> : null}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[0.65rem] uppercase tracking-wider text-ash">E-Mail *</span>
          <input
            type="email"
            placeholder="ihre@email.de"
            className="form-input"
            name="email"
            autoComplete="email"
            aria-invalid={!!state.errors?.email}
          />
          {state.errors?.email ? <span className="mt-1 block text-xs text-red-300">{state.errors.email}</span> : null}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[0.65rem] uppercase tracking-wider text-ash">Telefon</span>
          <input placeholder="Optional" className="form-input" name="phone" autoComplete="tel" />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-[0.65rem] uppercase tracking-wider text-ash">Ihre Standort</span>
        <input placeholder="z.B. Heilbronn, Industriehalle" className="form-input" name="location" />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-[0.65rem] uppercase tracking-wider text-ash">Nachricht *</span>
        <textarea
          name="message"
          rows={5}
          placeholder="Beschreiben Sie Ihr Projekt …"
          className="form-input resize-none"
          aria-invalid={!!state.errors?.message}
        />
        {state.errors?.message ? <span className="mt-1 block text-xs text-red-300">{state.errors.message}</span> : null}
      </label>

      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-accent" name="privacy" />
          <span className="text-xs font-light leading-relaxed text-ash">
            {privacy} *{" "}
            <a className="text-accent underline-offset-2 hover:underline" href="/datenschutz">
              Datenschutzerklärung
            </a>
          </span>
        </label>
        {state.errors?.privacy ? <span className="mt-1 block text-xs text-red-300">{state.errors.privacy}</span> : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-arrow inline-flex w-full items-center justify-center gap-2 bg-accent px-7 py-3.5 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void transition-colors hover:bg-accent-l disabled:opacity-60"
      >
        {pending ? "Wird gesendet …" : "Senden"} <Icon name="arrow-right" size={16} />
      </button>
    </form>
  );
}
