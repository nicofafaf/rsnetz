"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { prisma } from "@/lib/db";
import {
  clearLoginAttempts,
  getClientIp,
  getSession,
  rateLimitStatus,
  recordFailedLogin,
  requireAdminAction,
  startSession,
} from "@/lib/auth";
import { parseTransports, rpConfig, storeChallenge, takeChallenge } from "@/lib/webauthn";

const EXPIRED = "Die Anfrage ist abgelaufen. Bitte erneut starten.";

export async function passkeyRegisterOptions() {
  const session = await getSession();
  if (!session) return { error: "Die Sitzung ist abgelaufen. Bitte neu anmelden.", options: null };

  const cfg = await rpConfig();
  const existing = await prisma.passkey.findMany({ where: { userId: session.userId } });

  const options = await generateRegistrationOptions({
    rpName: cfg.rpName,
    rpID: cfg.rpID,
    userID: new TextEncoder().encode(session.userId),
    userName: session.email,
    userDisplayName: session.email,
    attestationType: "none",
    supportedAlgorithmIDs: [-7, -257],
    excludeCredentials: existing.map((item) => ({
      id: item.credentialId,
      transports: parseTransports(item.transports),
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });

  await storeChallenge(options.challenge, "register", session.userId);
  return { error: null, options };
}

export async function passkeyRegisterVerify(
  response: RegistrationResponseJSON,
  challenge: string,
  deviceName: string,
) {
  const session = await getSession();
  if (!session) return { error: "Die Sitzung ist abgelaufen. Bitte neu anmelden." };

  const row = await takeChallenge(challenge, "register");
  if (!row || row.userId !== session.userId) return { error: EXPIRED };

  const cfg = await rpConfig();
  try {
    const result = await verifyRegistrationResponse({
      response,
      expectedChallenge: row.challenge,
      expectedOrigin: cfg.origin,
      expectedRPID: cfg.rpID,
      requireUserVerification: false,
    });

    const credential = result.registrationInfo?.credential;
    if (!result.verified || !credential) return { error: "Der Passkey konnte nicht geprüft werden." };

    await prisma.passkey.create({
      data: {
        userId: session.userId,
        credentialId: credential.id,
        publicKey: Buffer.from(credential.publicKey).toString("base64url"),
        counter: credential.counter,
        transports: (credential.transports ?? []).join(","),
        deviceName: (deviceName || "Gerät").trim().slice(0, 60),
      },
    });

    revalidatePath("/admin/einstellungen");
    return { error: null };
  } catch (error) {
    console.error("Passkey-Registrierung fehlgeschlagen:", error);
    return { error: "Das Gerät hat keinen gültigen Passkey geliefert." };
  }
}

export async function passkeyLoginOptions() {
  const ip = await getClientIp();
  const status = await rateLimitStatus(ip, "passkey");
  if (status.blocked) {
    return { error: `Zu viele Versuche. Bitte in ${status.minutes} Minuten erneut.`, options: null };
  }

  const cfg = await rpConfig();
  const options = await generateAuthenticationOptions({
    rpID: cfg.rpID,
    userVerification: "preferred",
    allowCredentials: [],
  });

  await storeChallenge(options.challenge, "login");
  return { error: null, options };
}

export async function passkeyLoginVerify(response: AuthenticationResponseJSON, challenge: string) {
  const ip = await getClientIp();
  const blocked = await rateLimitStatus(ip, "passkey");
  if (blocked.blocked) {
    return { error: `Zu viele Versuche. Bitte in ${blocked.minutes} Minuten erneut.` };
  }

  const row = await takeChallenge(challenge, "login");
  if (!row) return { error: EXPIRED };

  const passkey = await prisma.passkey.findUnique({ where: { credentialId: response.id } });
  if (!passkey) {
    await recordFailedLogin(ip, "passkey");
    return { error: "Dieser Passkey ist hier nicht bekannt." };
  }

  const cfg = await rpConfig();
  try {
    const result = await verifyAuthenticationResponse({
      response,
      expectedChallenge: row.challenge,
      expectedOrigin: cfg.origin,
      expectedRPID: cfg.rpID,
      requireUserVerification: false,
      credential: {
        id: passkey.credentialId,
        publicKey: new Uint8Array(Buffer.from(passkey.publicKey, "base64url")),
        counter: passkey.counter,
        transports: parseTransports(passkey.transports),
      },
    });

    if (!result.verified) {
      await recordFailedLogin(ip, "passkey");
      return { error: "Die Anmeldung wurde nicht bestätigt." };
    }

    await prisma.passkey.update({
      where: { id: passkey.id },
      data: { counter: result.authenticationInfo.newCounter, lastUsedAt: new Date() },
    });
    await clearLoginAttempts(ip);
    await startSession(passkey.userId, true);
    return { error: null };
  } catch (error) {
    console.error("Passkey-Anmeldung fehlgeschlagen:", error);
    await recordFailedLogin(ip, "passkey");
    return { error: "Die Anmeldung ist fehlgeschlagen. Bitte das Passwort nutzen." };
  }
}

export async function deletePasskeyAction(formData: FormData) {
  const session = await requireAdminAction(formData);
  const id = String(formData.get("id") ?? "");
  await prisma.passkey.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/admin/einstellungen");
  redirect("/admin/einstellungen?ok=1");
}
