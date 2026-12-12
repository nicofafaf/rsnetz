import { cache } from "react";
import { prisma } from "./db";
import { ensureSeed } from "./seed";
import { makeT, loadAllTexts } from "./texts";
import { getSettings } from "./settings";
import type { Media, Reference, Service } from "@prisma/client";

export type ServiceWithImage = Service & { image: Media | null };
export type ReferenceWithImage = Reference & { image: Media | null };

export const getSiteData = cache(async () => {
  await ensureSeed();
  const [texts, settings, services, references] = await Promise.all([
    loadAllTexts(),
    getSettings(),
    prisma.service.findMany({
      where: { deletedAt: null },
      include: { image: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
    prisma.reference.findMany({
      where: { deletedAt: null },
      include: { image: true },
      orderBy: [{ sortOrder: "asc" }, { project: "asc" }],
    }),
  ]);
  const mediaIds = [settings.design.heroImageId, settings.design.logoId].filter(Boolean) as string[];
  const media = mediaIds.length
    ? await prisma.media.findMany({ where: { id: { in: mediaIds } } })
    : [];
  const byId = new Map(media.map((m) => [m.id, m]));

  return {
    t: makeT(texts),
    settings,
    hero: settings.design.heroImageId ? (byId.get(settings.design.heroImageId) ?? null) : null,
    logo: settings.design.logoId ? (byId.get(settings.design.logoId) ?? null) : null,
    services: services as ServiceWithImage[],
    activeServices: (services as ServiceWithImage[]).filter((s) => s.active),
    references: references as ReferenceWithImage[],
  };
});

export async function getService(slug: string) {
  await ensureSeed();
  return prisma.service.findFirst({
    where: { slug, deletedAt: null },
    include: { image: true },
  });
}
