import { headers } from "next/headers";
import { prisma } from "./db";
import type { AuthenticatorTransportFuture } from "@simplewebauthn/server";

export const CHALLENGE_TTL_MS = 5 * 60 * 1000;

export type RpConfig = { rpID: string; origin: string; rpName: string };

/** Domain und Origin kommen aus der Anfrage, damit der Passkey an genau diese Adresse gebunden ist. */
export async function rpConfig(): Promise<RpConfig> {
  const h = await headers();
  const forwardedHost = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000").split(",")[0].trim();
  const host = forwardedHost.replace(/^https?:\/\//, "");
  const protoHeader = (h.get("x-forwarded-proto") ?? "").split(",")[0].trim();
  const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.startsWith("10.") || host.startsWith("192.168.");
  const proto = protoHeader === "http" || protoHeader === "https" ? protoHeader : isLocal ? "http" : "https";
  return {
    rpID: host.split(":")[0],
    origin: `${proto}://${host}`,
    rpName: "RS Netzmontagen",
  };
}

export type ChallengeKind = "register" | "login";

export async function storeChallenge(challenge: string, kind: ChallengeKind, userId?: string) {
  await prisma.webAuthnChallenge.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.webAuthnChallenge.create({
    data: {
      challenge,
      kind,
      userId: userId ?? null,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
    },
  });
}

/** Nimmt die Challenge genau einmal aus der Datenbank. Sie muss zum Vorgang passen und darf nicht abgelaufen sein. */
export async function takeChallenge(challenge: string, kind: ChallengeKind) {
  if (!challenge || typeof challenge !== "string") return null;
  const row = await prisma.webAuthnChallenge.findUnique({ where: { challenge } });
  if (!row || row.kind !== kind) return null;
  await prisma.webAuthnChallenge.delete({ where: { id: row.id } }).catch(() => {});
  if (row.expiresAt.getTime() < Date.now()) return null;
  return row;
}

export function parseTransports(value: string): AuthenticatorTransportFuture[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean) as AuthenticatorTransportFuture[];
}
