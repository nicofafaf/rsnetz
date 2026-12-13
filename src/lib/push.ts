import { prisma } from "./db";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const webpush: any = require("web-push");

type VapidKeys = { publicKey: string; privateKey: string };

export async function getVapidKeys(): Promise<VapidKeys> {
  const row = await prisma.setting.findUnique({ where: { key: "vapid" } });
  const stored = row?.value as { publicKey?: string; privateKey?: string } | null;
  if (stored?.publicKey && stored?.privateKey) {
    return { publicKey: stored.publicKey, privateKey: stored.privateKey };
  }
  const keys = webpush.generateVAPIDKeys();
  await prisma.setting.upsert({
    where: { key: "vapid" },
    update: { value: { publicKey: keys.publicKey, privateKey: keys.privateKey } },
    create: { key: "vapid", value: { publicKey: keys.publicKey, privateKey: keys.privateKey } },
  });
  return { publicKey: keys.publicKey, privateKey: keys.privateKey };
}

export async function getVapidPublicKey(): Promise<string> {
  const keys = await getVapidKeys();
  return keys.publicKey;
}

export async function sendPushToAll(payload: { title: string; body: string; url?: string }) {
  const keys = await getVapidKeys();
  webpush.setVapidDetails("mailto:ramiz.selmani@gmx.de", keys.publicKey, keys.privateKey);

  const subs = await prisma.pushSubscription.findMany();
  if (!subs.length) return;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
        );
      } catch (error: any) {
        const status = error?.statusCode;
        if (status === 404 || status === 410) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        }
      }
    }),
  );
}