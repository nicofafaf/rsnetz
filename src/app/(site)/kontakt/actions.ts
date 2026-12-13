"use server";

import { prisma } from "@/lib/db";
import { sendContactMail } from "@/lib/mail";
import { sendPushToAll } from "@/lib/push";

export type ContactState = {
  ok: boolean;
  errors?: Partial<Record<"name" | "email" | "message" | "privacy" | "form", string>>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const honeypot = value(formData, "website");
  const timestamp = Number(value(formData, "ts"));
  const elapsed = Date.now() - timestamp;

  if (honeypot) return { ok: true };
  if (!Number.isFinite(timestamp) || elapsed < 3000) {
    return { ok: false, errors: { form: "Das Formular wurde zu schnell abgeschickt. Bitte erneut senden." } };
  }
  if (elapsed > 2 * 60 * 60 * 1000) {
    return { ok: false, errors: { form: "Das Formular ist abgelaufen. Bitte erneut senden." } };
  }

  const name = value(formData, "name").slice(0, 200);
  const email = value(formData, "email").slice(0, 200);
  const phone = value(formData, "phone").slice(0, 60);
  const location = value(formData, "location").slice(0, 200);
  const message = value(formData, "message").slice(0, 8000);
  const privacy = formData.get("privacy");

  const errors: ContactState["errors"] = {};
  if (name.length < 2) errors.name = "Bitte Namen eintragen.";
  if (!EMAIL.test(email)) errors.email = "Bitte eine gültige E-Mail-Adresse eintragen.";
  if (message.length < 10) errors.message = "Bitte kurz beschreiben, worum es geht.";
  if (!privacy) errors.privacy = "Bitte den Datenschutz-Hinweis bestätigen.";
  if (Object.keys(errors).length) return { ok: false, errors };

  try {
    await prisma.contactMessage.create({ data: { name, email, phone, location, message } });
  } catch {
    return { ok: false, errors: { form: "Speichern fehlgeschlagen. Bitte später erneut versuchen." } };
  }

  await sendContactMail({ name, email, phone, location, message });
  try {
    await sendPushToAll({
      title: "Neue Anfrage",
      body: `${name}${location ? ` (${location})` : ""}: ${message.slice(0, 120)}`,
      url: "/admin/nachrichten",
    });
  } catch {
    /* Push ist optional; Anfrage bleibt gespeichert. */
  }
  return { ok: true };
}
