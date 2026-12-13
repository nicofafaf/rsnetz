import nodemailer from "nodemailer";
import { getSettings, type SmtpSettings } from "./settings";

type ContactMail = {
  name: string;
  email: string;
  phone: string;
  location: string;
  message: string;
};

function transportFor(smtp: SmtpSettings) {
  return nodemailer.createTransport({
    host: smtp.host,
    port: Number(smtp.port) || 587,
    secure: Boolean(smtp.secure),
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  });
}

/** Schickt eine Testmail mit den gespeicherten Werten. Gibt den Fehler zurück, damit der Admin ihn sieht. */
export async function sendTestMail(): Promise<{ ok: boolean; error?: string }> {
  const { smtp } = await getSettings();
  if (!smtp.host) return { ok: false, error: "Kein SMTP-Server gespeichert." };
  if (!smtp.to) return { ok: false, error: "Kein Empfänger gespeichert." };
  try {
    const transport = transportFor(smtp);
    await transport.sendMail({
      from: smtp.from || smtp.user,
      to: smtp.to,
      subject: "Testmail von rsnetz.info",
      text: "Wenn Sie diese Mail lesen, funktioniert der Versand aus dem Kontaktformular.\n\nDiese Mail wurde im Adminbereich ausgelöst.",
    });
    return { ok: true };
  } catch (error) {
    console.error("SMTP-Test fehlgeschlagen:", error);
    return { ok: false, error: error instanceof Error ? error.message : "Unbekannter Fehler." };
  }
}

export async function sendContactMail(data: ContactMail): Promise<boolean> {
  const { smtp, contact } = await getSettings();
  if (!smtp.host || !smtp.to) return false;
  try {
    const transport = transportFor(smtp);
    const text = [
      `Name: ${data.name}`,
      `E-Mail: ${data.email}`,
      `Telefon: ${data.phone || "–"}`,
      `Ort: ${data.location || "–"}`,
      "",
      data.message,
    ].join("\n");
    await transport.sendMail({
      from: smtp.from || smtp.user,
      to: smtp.to || contact.email,
      replyTo: data.email,
      subject: `Anfrage über rsnetz.info: ${data.name}`,
      text,
    });
    return true;
  } catch (error) {
    console.error("SMTP-Versand fehlgeschlagen:", error);
    return false;
  }
}
