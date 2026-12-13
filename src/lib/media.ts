import path from "node:path";
import fs from "node:fs/promises";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { prisma } from "./db";
import type { Media } from "@prisma/client";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export function uploadRoot(): string {
  return process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.join(process.cwd(), "uploads");
}

export function mediaSrc(filename: string): string {
  return "/media/" + filename.split("/").map(encodeURIComponent).join("/");
}

export function mediaPath(filename: string): string | null {
  const root = uploadRoot();
  const abs = path.resolve(root, filename);
  if (!abs.startsWith(root + path.sep)) return null;
  return abs;
}

export async function storeUpload(file: File, alt = ""): Promise<Media> {
  const buffer = Buffer.from(await file.arrayBuffer());
  return storeImageBuffer(buffer, alt, file.name || "upload");
}

export async function storeImageBuffer(buffer: Buffer, alt: string, originalName: string): Promise<Media> {
  if (!buffer.length) throw new Error("Die Datei ist leer.");
  if (buffer.length > MAX_UPLOAD_BYTES) throw new Error("Das Bild ist größer als 15 MB.");
  return writeImage(buffer, alt, originalName || "upload");
}

async function writeImage(buffer: Buffer, alt: string, originalName: string): Promise<Media> {
  const meta = await sharp(buffer).metadata();
  if (!meta.width || !meta.height) throw new Error("Die Datei ist kein Bild.");

  const month = new Date().toISOString().slice(0, 7).replace("-", "/");
  const filename = `${month}/${randomBytes(8).toString("hex")}.webp`;
  const target = mediaPath(filename);
  if (!target) throw new Error("Ungültiger Speicherort.");

  await fs.mkdir(path.dirname(target), { recursive: true });
  const out = await sharp(buffer)
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(target);

  return prisma.media.create({
    data: {
      filename,
      originalName,
      alt,
      mime: "image/webp",
      width: out.width,
      height: out.height,
      size: out.size,
    },
  });
}

export async function replaceMediaImage(id: string, file: File): Promise<Media> {
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) throw new Error("Bild nicht gefunden.");
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > MAX_UPLOAD_BYTES) throw new Error("Das Bild ist größer als 15 MB.");

  const created = await writeImage(buffer, media.alt, media.originalName);
  const updated = await prisma.media.update({
    where: { id },
    data: {
      filename: created.filename,
      width: created.width,
      height: created.height,
      size: created.size,
      mime: created.mime,
    },
  });
  await prisma.media.delete({ where: { id: created.id } });
  await removeMediaFile(media.filename);
  return updated;
}

export async function removeMediaFile(filename: string) {
  if (filename.startsWith("seed/")) {
    const target = mediaPath(filename);
    if (target) await fs.rm(target, { force: true });
    return;
  }
  const target = mediaPath(filename);
  if (target) await fs.rm(target, { force: true });
}

export type MediaUsage = {
  design: string[];
  services: string[];
  references: string[];
};

function designRefs(value: unknown, id: string): string[] {
  const design = value as { heroImageId?: string | null; logoId?: string | null } | null;
  const out: string[] = [];
  if (design?.heroImageId === id) out.push("Hero-Bild");
  if (design?.logoId === id) out.push("Logo");
  return out;
}

export function usageLabels(usage: MediaUsage): string[] {
  return [
    ...usage.design,
    ...usage.services.map((title) => `Leistung „${title}“`),
    ...usage.references.map((project) => `Referenz „${project}“`),
  ];
}

export async function mediaUsage(id: string): Promise<MediaUsage> {
  const [services, references, designRow] = await Promise.all([
    prisma.service.findMany({ where: { imageId: id }, select: { title: true } }),
    prisma.reference.findMany({ where: { imageId: id }, select: { project: true } }),
    prisma.setting.findUnique({ where: { key: "design" } }),
  ]);
  return {
    design: designRefs(designRow?.value, id),
    services: services.map((item) => item.title),
    references: references.map((item) => item.project),
  };
}

export function usageFromDesign(value: unknown, id: string): string[] {
  return designRefs(value, id);
}

export async function fileExists(filename: string): Promise<boolean> {
  const target = mediaPath(filename);
  if (!target) return false;
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}
