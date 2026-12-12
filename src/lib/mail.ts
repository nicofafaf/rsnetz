import nodemailer from "nodemailer";
import { getSettings } from "./settings";

type ContactMail = {
  name: string;
  email: string;
  phone: string;
  location: string;
  message: string;
};

export async function sendContactMail(data: ContactMail): Promise<boolean> {
  const { smtp, contact } = await getSettings();
  if (!smtp.host || !smtp.to) return false;
  try {
    const transport = nodemailer.createTransport({
      host: smtp.host,
      port: Number(smtp.port) || 587,
      secure: Boolean(smtp.secure),
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    });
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
