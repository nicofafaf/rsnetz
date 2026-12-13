"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PAGES, fieldList } from "@/lib/content";
import { requireAdminAction, createAdmin, login, destroySession, startSession, changeEmail, changePassword } from "@/lib/auth";
import {
  DEFAULT_DESIGN,
  DEFAULT_SMTP,
  DEFAULT_CONTACT,
  getSettings,
  saveSetting,
  type ContactSettings,
  type DesignSettings,
  type SeoSettings,
  type SmtpSettings,
} from "@/lib/settings";
import { storeUpload, replaceMediaImage, removeMediaFile, mediaUsage, usageLabels } from "@/lib/media";
import { sendTestMail } from "@/lib/mail";
import { ensureSeed } from "@/lib/seed";
import { fileExists } from "@/lib/media";

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function num(formData: FormData, key: string, fallback = 0): number {
  const value = Number(str(formData, key).replace(",", "."));
  return Number.isFinite(value) ? value : fallback;
}

function refresh() {
  revalidatePath("/", "layout");
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/* ---------- Auth ---------- */

export async function setupAction(formData: FormData) {
  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const repeat = String(formData.get("password2") ?? "");
  if (password !== repeat) redirect("/admin/setup?fehler=Die+Passw%C3%B6rter+sind+anders.");
  try {
    const user = await createAdmin(email, password);
    await ensureSeed();
    await startSession(user.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Anlegen fehlgeschlagen.";
    redirect(`/admin/setup?fehler=${encodeURIComponent(message)}`);
  }
  redirect("/admin");
}

export async function loginAction(formData: FormData) {
  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const result = await login(email, password, formData.get("remember") === "on");
  if (result.error) redirect(`/admin/login?fehler=${encodeURIComponent(result.error)}`);
  redirect("/admin");
}

export async function logoutAction(formData: FormData) {
  await requireAdminAction(formData);
  await destroySession();
  redirect("/admin/login");
}

/* ---------- Texte ---------- */

export async function saveTextsAction(formData: FormData) {
  await requireAdminAction(formData);
  const page = str(formData, "page");
  const def = PAGES.find((item) => item.id === page);
  if (!def) redirect("/admin/texte");

  const writes = fieldList(page).flatMap((field) => {
    const value = formData.get(`f_${field.key}`);
    if (value === null) return [];
    return [
      prisma.contentText.upsert({
        where: { page_key: { page, key: field.key } },
        update: { value: String(value) },
        create: { page, key: field.key, value: String(value) },
      }),
    ];
  });
  await prisma.$transaction(writes);
  refresh();
  redirect(`/admin/texte?page=${page}&ok=1`);
}

/* ---------- Design / Kontakt / SEO / SMTP ---------- */

export async function saveDesignAction(formData: FormData) {
  await requireAdminAction(formData);
  const current = (await getSettings()).design;
  const accent = str(formData, "accent");
  const design: DesignSettings = {
    accent: /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : current.accent,
    fontSize: Math.min(22, Math.max(14, num(formData, "fontSize", current.fontSize))),
    heroImageId: str(formData, "heroImageId") || null,
    logoId: str(formData, "logoId") || null,
  };
  await saveSetting("design", design);
  refresh();
  redirect("/admin/design?ok=1");
}

export async function saveContactAction(formData: FormData) {
  await requireAdminAction(formData);
  const contact: ContactSettings = {
    company: str(formData, "company") || DEFAULT_CONTACT.company,
    owner: str(formData, "owner"),
    phone: str(formData, "phone"),
    phoneRaw: str(formData, "phoneRaw").replace(/[^\d+]/g, ""),
    email: str(formData, "email"),
    street: str(formData, "street"),
    zip: str(formData, "zip"),
    city: str(formData, "city"),
    hours: str(formData, "hours"),
    hoursNote: str(formData, "hoursNote"),
  };
  await saveSetting("contact", contact);
  refresh();
  redirect("/admin/kontakt?ok=1");
}

export async function saveSeoAction(formData: FormData) {
  await requireAdminAction(formData);
  const seo: SeoSettings = {
    googleVerification: str(formData, "googleVerification"),
    bingVerification: str(formData, "bingVerification"),
  };
  await saveSetting("seo", seo);
  refresh();
  redirect("/admin/einstellungen?ok=1");
}

export async function saveSmtpAction(formData: FormData) {
  await requireAdminAction(formData);
  const current = (await getSettings()).smtp;
  const pass = String(formData.get("pass") ?? "");
  const smtp: SmtpSettings = {
    host: str(formData, "host"),
    port: num(formData, "port", DEFAULT_SMTP.port),
    secure: formData.get("secure") === "on",
    user: str(formData, "user"),
    // Leeres Feld heißt: gespeichertes Passwort behalten.
    pass: pass === "" ? current.pass : pass,
    from: str(formData, "from"),
    to: str(formData, "to"),
  };
  await saveSetting("smtp", smtp);
  redirect("/admin/einstellungen?ok=1");
}

export async function testSmtpAction(formData: FormData) {
  await requireAdminAction(formData);
  const result = await sendTestMail();
  if (result.ok) redirect("/admin/einstellungen?mail=1");
  const text = (result.error ?? "Versand fehlgeschlagen.").slice(0, 300);
  redirect(`/admin/einstellungen?mailfehler=${encodeURIComponent(text)}`);
}

export async function saveAccountAction(formData: FormData) {
  await requireAdminAction(formData);
  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const repeat = String(formData.get("password2") ?? "");
  try {
    if (email) await changeEmail(email);
    if (password) {
      if (password !== repeat) throw new Error("Die Passwörter sind anders.");
      await changePassword(password);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Speichern fehlgeschlagen.";
    redirect(`/admin/einstellungen?fehler=${encodeURIComponent(message)}`);
  }
  redirect("/admin/einstellungen?ok=1");
}

/* ---------- Leistungen ---------- */

async function resolveImageId(formData: FormData, current: string | null): Promise<string | null> {
  const file = formData.get("imageFile");
  if (file instanceof File && file.size > 0) {
    const media = await storeUpload(file, str(formData, "imageAlt"));
    return media.id;
  }
  const selected = str(formData, "imageId");
  if (selected === "__none__") return null;
  return selected || current;
}

export async function saveServiceAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) redirect("/admin/leistungen?fehler=Titel+fehlt.");

  const existing = id ? await prisma.service.findUnique({ where: { id } }) : null;
  const slug = slugify(str(formData, "slug") || title) || `leistung-${Date.now()}`;
  const imageId = await resolveImageId(formData, existing?.imageId ?? null);

  const data = {
    title,
    slug,
    excerpt: str(formData, "excerpt"),
    body: String(formData.get("body") ?? ""),
    imageId,
    metaTitle: str(formData, "metaTitle") || `${title} | RS Netzmontagen`,
    metaDescription: str(formData, "metaDescription") || str(formData, "excerpt"),
    sortOrder: num(formData, "sortOrder", 0),
    active: formData.get("active") === "on",
  };

  try {
    if (existing) {
      await prisma.service.update({ where: { id: existing.id }, data });
    } else {
      await prisma.service.create({ data });
    }
  } catch {
    redirect("/admin/leistungen?fehler=Speichern+fehlgeschlagen.+Slug+schon+vergeben%3F");
  }
  refresh();
  redirect("/admin/leistungen?ok=1");
}

export async function deleteServiceAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  await prisma.service.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
  refresh();
  redirect("/admin/leistungen?ok=1");
}

export async function restoreServiceAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.service.update({
    where: { id: str(formData, "id") },
    data: { deletedAt: null },
  });
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

export async function purgeServiceAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.service.delete({ where: { id: str(formData, "id") } });
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

/* ---------- Referenzen ---------- */

export async function saveReferenceAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const existing = id ? await prisma.reference.findUnique({ where: { id } }) : null;
  const imageId = await resolveImageId(formData, existing?.imageId ?? null);
  const yearRaw = str(formData, "year");
  const data = {
    project: str(formData, "project") || "Projekt",
    location: str(formData, "location"),
    year: yearRaw ? Math.round(num(formData, "year", 0)) : null,
    category: str(formData, "category") || "Allgemein",
    imageId,
    sortOrder: num(formData, "sortOrder", 0),
  };
  if (existing) {
    await prisma.reference.update({ where: { id: existing.id }, data });
  } else {
    await prisma.reference.create({ data });
  }
  refresh();
  redirect("/admin/referenzen?ok=1");
}

export async function deleteReferenceAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.reference.update({
    where: { id: str(formData, "id") },
    data: { deletedAt: new Date() },
  });
  refresh();
  redirect("/admin/referenzen?ok=1");
}

export async function restoreReferenceAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.reference.update({
    where: { id: str(formData, "id") },
    data: { deletedAt: null },
  });
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

export async function purgeReferenceAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.reference.delete({ where: { id: str(formData, "id") } });
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

/* ---------- Bilder ---------- */

export async function uploadMediaAction(formData: FormData) {
  await requireAdminAction(formData);
  const files = formData.getAll("files").filter((file): file is File => file instanceof File && file.size > 0);
  if (!files.length) redirect("/admin/bilder?fehler=Keine+Datei+ausgew%C3%A4hlt.");
  const alt = str(formData, "alt");
  const errors: string[] = [];
  let created = 0;
  for (const file of files) {
    try {
      await storeUpload(file, alt || file.name.replace(/\.[a-z0-9]+$/i, ""));
      created += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload fehlgeschlagen.";
      errors.push(`${file.name}: ${message}`);
    }
  }
  refresh();
  if (errors.length) {
    const prefix = created ? `${created} Bild(er) gespeichert. ` : "";
    redirect(`/admin/bilder?fehler=${encodeURIComponent(prefix + errors.join(" "))}`);
  }
  redirect("/admin/bilder?ok=1");
}

export async function updateMediaAction(formData: FormData) {
  await requireAdminAction(formData);
  const file = formData.get("file");
  try {
    if (file instanceof File && file.size > 0) {
      await replaceMediaImage(str(formData, "id"), file);
    }
    await prisma.media.update({
      where: { id: str(formData, "id") },
      data: { alt: str(formData, "alt") },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Speichern fehlgeschlagen.";
    redirect(`/admin/bilder?fehler=${encodeURIComponent(message)}`);
  }
  refresh();
  redirect("/admin/bilder?ok=1");
}

export async function deleteMediaAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const labels = usageLabels(await mediaUsage(id));
  if (labels.length) {
    redirect(
      `/admin/bilder?fehler=${encodeURIComponent(
        `Dieses Bild wird noch verwendet (${labels.join(", ")}). Bitte dort entfernen oder das Bild ersetzen.`,
      )}`,
    );
  }
  await prisma.$transaction([
    prisma.service.updateMany({ where: { imageId: id }, data: { imageId: null } }),
    prisma.reference.updateMany({ where: { imageId: id }, data: { imageId: null } }),
    prisma.media.update({ where: { id }, data: { deletedAt: new Date() } }),
  ]);
  refresh();
  redirect("/admin/bilder?ok=1");
}

export async function restoreMediaAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.media.update({ where: { id: str(formData, "id") }, data: { deletedAt: null } });
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

export async function purgeMediaAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const media = await prisma.media.findUnique({ where: { id } });
  if (media) {
    await prisma.media.delete({ where: { id } });
    await removeMediaFile(media.filename);
  }
  refresh();
  redirect("/admin/papierkorb?ok=1");
}

/* ---------- Nachrichten ---------- */

export async function toggleMessageAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (message) {
    const read = !message.read;
    await prisma.contactMessage.update({
      where: { id },
      data: { read, status: read && message.status === "neu" ? "arbeit" : !read ? "neu" : message.status },
    });
  }
  redirect(str(formData, "back") || "/admin/nachrichten");
}

const MESSAGE_STATUS = new Set(["neu", "arbeit", "erledigt"]);

export async function saveMessageAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  const status = MESSAGE_STATUS.has(str(formData, "status")) ? str(formData, "status") : "neu";
  const note = String(formData.get("note") ?? "").slice(0, 4000);
  await prisma.contactMessage.update({
    where: { id },
    data: { status, note, read: status !== "neu" },
  });
  redirect(str(formData, "back") || `/admin/nachrichten/${id}?ok=1`);
}

export async function markMessageDoneAction(formData: FormData) {
  await requireAdminAction(formData);
  const id = str(formData, "id");
  await prisma.contactMessage.update({ where: { id }, data: { status: "erledigt", read: true } });
  redirect(str(formData, "back") || "/admin/nachrichten?ok=1");
}

export async function deleteMessageAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.contactMessage.update({
    where: { id: str(formData, "id") },
    data: { deletedAt: new Date() },
  });
  redirect("/admin/nachrichten?ok=1");
}

export async function restoreMessageAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.contactMessage.update({
    where: { id: str(formData, "id") },
    data: { deletedAt: null },
  });
  redirect("/admin/papierkorb?ok=1");
}

export async function purgeMessageAction(formData: FormData) {
  await requireAdminAction(formData);
  await prisma.contactMessage.delete({ where: { id: str(formData, "id") } });
  redirect("/admin/papierkorb?ok=1");
}

/* ---------- Import ---------- */

type BackupShape = {
  version: number;
  createdAt: string;
  texts: { page: string; key: string; value: string }[];
  services: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    body: string;
    imageId: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    sortOrder: number;
    active: boolean;
    deletedAt: string | null;
  }[];
  references: {
    id: string;
    project: string;
    location: string;
    year: number | null;
    category: string;
    imageId: string | null;
    sortOrder: number;
    deletedAt: string | null;
  }[];
  media: {
    id: string;
    filename: string;
    originalName: string;
    alt: string;
    mime: string;
    width: number;
    height: number;
    size: number;
    deletedAt: string | null;
  }[];
  messages: {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    message: string;
    read: boolean;
    createdAt: string;
    deletedAt: string | null;
  }[];
  settings: Record<string, unknown>;
};

export async function importBackupAction(formData: FormData) {
  await requireAdminAction(formData);
  const file = formData.get("backup");
  if (!(file instanceof File) || file.size === 0) {
    redirect("/admin/einstellungen?fehler=Keine+Datei+ausgew%C3%A4hlt.");
  }
  let data: BackupShape;
  try {
    data = JSON.parse(await file.text()) as BackupShape;
    if (!data || typeof data !== "object" || !Array.isArray(data.texts)) throw new Error("Format falsch");
  } catch {
    redirect("/admin/einstellungen?fehler=Die+Datei+ist+kein+g%C3%BCltiges+Backup.");
  }

  const keepImages: BackupShape["media"] = [];
  for (const media of data.media ?? []) {
    if (await fileExists(media.filename)) keepImages.push(media);
  }
  const imageIds = new Set(keepImages.map((m) => m.id));

  await prisma.$transaction([
    prisma.contentText.deleteMany(),
    prisma.service.deleteMany(),
    prisma.reference.deleteMany(),
    prisma.media.deleteMany(),
    prisma.contactMessage.deleteMany(),
  ]);

  await prisma.contentText.createMany({
    data: data.texts.filter((row) => row.page && row.key),
    skipDuplicates: true,
  });
  if (keepImages.length) {
    await prisma.media.createMany({
      data: keepImages.map((media) => ({ ...media, deletedAt: media.deletedAt ? new Date(media.deletedAt) : null })),
    });
  }
  if (data.services?.length) {
    await prisma.service.createMany({
      data: data.services.map((service) => ({
        ...service,
        imageId: service.imageId && imageIds.has(service.imageId) ? service.imageId : null,
        deletedAt: service.deletedAt ? new Date(service.deletedAt) : null,
      })),
    });
  }
  if (data.references?.length) {
    await prisma.reference.createMany({
      data: data.references.map((reference) => ({
        ...reference,
        imageId: reference.imageId && imageIds.has(reference.imageId) ? reference.imageId : null,
        deletedAt: reference.deletedAt ? new Date(reference.deletedAt) : null,
      })),
    });
  }
  if (data.messages?.length) {
    await prisma.contactMessage.createMany({
      data: data.messages.map((message) => ({
        ...message,
        createdAt: new Date(message.createdAt),
        deletedAt: message.deletedAt ? new Date(message.deletedAt) : null,
      })),
    });
  }
  for (const [key, value] of Object.entries(data.settings ?? {})) {
    if (!["contact", "design", "seo", "smtp", "seed"].includes(key)) continue;
    await prisma.setting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
  }
  refresh();
  redirect("/admin/einstellungen?ok=1");
}

/* ---------- Defaults (Reset) ---------- */

export async function resetDesignAction(formData: FormData) {
  await requireAdminAction(formData);
  const current = (await getSettings()).design;
  await saveSetting("design", {
    ...DEFAULT_DESIGN,
    heroImageId: current.heroImageId,
    logoId: current.logoId,
  } as DesignSettings);
  refresh();
  redirect("/admin/design?ok=1");
}
