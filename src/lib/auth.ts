import { cookies, headers } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { redirect } from "next/navigation";
import { prisma } from "./db";

const COOKIE_NAME = "rs_session";
const SESSION_DAYS = 30;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export type AdminSession = {
  id: string;
  csrfToken: string;
  expiresAt: Date;
  userId: string;
  email: string;
};

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function siteIsHttps() {
  const url = process.env.SITE_URL ?? "";
  if (url) return url.startsWith("https://");
  return process.env.NODE_ENV === "production";
}

export async function adminExists(): Promise<boolean> {
  try {
    return (await prisma.adminUser.count()) > 0;
  } catch {
    return false;
  }
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email);
}

export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "Das Passwort braucht mindestens 10 Zeichen.";
  if (!/[A-Za-zÄÖÜäöü]/.test(password) || !/[0-9]/.test(password))
    return "Das Passwort braucht Buchstaben und Zahlen.";
  return null;
}

export async function createAdmin(email: string, password: string) {
  if (await adminExists()) throw new Error("Es gibt bereits einen Zugang.");
  if (!validEmail(email)) throw new Error("Bitte eine gültige E-Mail-Adresse eintragen.");
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  const passwordHash = await hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  return prisma.adminUser.create({
    data: { email: email.trim().toLowerCase(), passwordHash },
  });
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : (h.get("x-real-ip") ?? "local");
  return sha256(ip).slice(0, 32);
}

export async function rateLimitStatus(ip: string, email: string) {
  const since = new Date(Date.now() - WINDOW_MS);
  const attempts = await prisma.loginAttempt.findMany({
    where: {
      createdAt: { gte: since },
      OR: [{ ip }, { email: email.trim().toLowerCase() }],
    },
    orderBy: { createdAt: "asc" },
  });
  if (attempts.length < MAX_ATTEMPTS) return { blocked: false, minutes: 0 };
  const unlockAt = new Date(attempts[0].createdAt.getTime() + WINDOW_MS).getTime();
  const minutes = Math.max(1, Math.ceil((unlockAt - Date.now()) / 60000));
  return { blocked: true, minutes };
}

export async function recordFailedLogin(ip: string, email: string) {
  await prisma.loginAttempt.create({ data: { ip, email: email.trim().toLowerCase().slice(0, 200) } });
  await prisma.loginAttempt.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
}

export async function clearLoginAttempts(ip: string) {
  await prisma.loginAttempt.deleteMany({ where: { ip } });
}

export async function login(email: string, password: string, remember = true) {
  const ip = await getClientIp();
  const status = await rateLimitStatus(ip, email);
  if (status.blocked) {
    return { error: `Zu viele Versuche. Bitte in ${status.minutes} Minuten erneut.` as string };
  }
  const user = await prisma.adminUser.findUnique({ where: { email: email.trim().toLowerCase() } });
  const ok = user ? await verify(user.passwordHash, password).catch(() => false) : false;
  if (!user || !ok) {
    await recordFailedLogin(ip, email);
    return { error: "E-Mail oder Passwort ist falsch." };
  }
  await clearLoginAttempts(ip);
  await startSession(user.id, remember);
  return { error: null };
}

export async function startSession(userId: string, remember = true) {
  const raw = randomBytes(32).toString("base64url");
  const csrfToken = randomBytes(24).toString("base64url");
  const ttl = remember ? SESSION_DAYS * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttl);
  await prisma.session.create({
    data: { tokenHash: sha256(raw), csrfToken, userId, expiresAt },
  });
  const store = await cookies();
  store.set(COOKIE_NAME, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: siteIsHttps(),
    path: "/",
    ...(remember ? { expires: expiresAt } : {}),
  });
}

export async function getSession(): Promise<AdminSession | null> {
  try {
    const store = await cookies();
    const raw = store.get(COOKIE_NAME)?.value;
    if (!raw) return null;
    const session = await prisma.session.findUnique({
      where: { tokenHash: sha256(raw) },
      include: { user: true },
    });
    if (!session || session.expiresAt.getTime() < Date.now()) return null;
    return {
      id: session.id,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      userId: session.userId,
      email: session.user.email,
    };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (raw) {
    await prisma.session.deleteMany({ where: { tokenHash: sha256(raw) } });
  }
  store.delete(COOKIE_NAME);
}

export function csrfMatches(expected: string, given: unknown): boolean {
  const token = typeof given === "string" ? given : "";
  if (!expected || token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export async function requireSession(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requireAdminAction(formData: FormData): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!csrfMatches(session.csrfToken, formData.get("csrf"))) {
    throw new Error("Ungültige Anfrage.");
  }
  return session;
}

export async function checkPassword(password: string): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  const user = await prisma.adminUser.findUnique({ where: { id: session.userId } });
  if (!user) return false;
  return verify(user.passwordHash, password).catch(() => false);
}

export async function changePassword(newPassword: string) {
  const problem = passwordProblem(newPassword);
  if (problem) throw new Error(problem);
  const session = await getSession();
  if (!session) throw new Error("Nicht angemeldet.");
  const passwordHash = await hash(newPassword, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  await prisma.adminUser.update({ where: { id: session.userId }, data: { passwordHash } });
  await prisma.session.deleteMany({ where: { userId: session.userId, id: { not: session.id } } });
}

export async function changeEmail(email: string) {
  if (!validEmail(email)) throw new Error("Bitte eine gültige E-Mail-Adresse eintragen.");
  const session = await getSession();
  if (!session) throw new Error("Nicht angemeldet.");
  await prisma.adminUser.update({
    where: { id: session.userId },
    data: { email: email.trim().toLowerCase() },
  });
}
