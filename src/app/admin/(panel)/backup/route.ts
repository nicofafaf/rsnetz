import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Nicht angemeldet", { status: 401 });

  const [texts, services, references, media, messages, settings] = await Promise.all([
    prisma.contentText.findMany(),
    prisma.service.findMany(),
    prisma.reference.findMany(),
    prisma.media.findMany(),
    prisma.contactMessage.findMany(),
    prisma.setting.findMany({ where: { key: { in: ["contact", "design", "seo", "smtp"] } } }),
  ]);

  const payload = {
    version: 1,
    createdAt: new Date().toISOString(),
    texts: texts.map(({ page, key, value }) => ({ page, key, value })),
    services,
    references,
    media,
    messages,
    settings: Object.fromEntries(settings.map((row) => [row.key, row.value])),
  };

  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="rsnetz-backup-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
