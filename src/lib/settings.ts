import { prisma } from "./db";

export type ContactSettings = {
  company: string;
  owner: string;
  phone: string;
  phoneRaw: string;
  email: string;
  street: string;
  zip: string;
  city: string;
  hours: string;
  hoursNote: string;
};

export type DesignSettings = {
  accent: string;
  fontSize: number;
  heroImageId: string | null;
  logoId: string | null;
};

export type SeoSettings = {
  googleVerification: string;
  bingVerification: string;
};

export type SmtpSettings = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
};

export type Settings = {
  contact: ContactSettings;
  design: DesignSettings;
  seo: SeoSettings;
  smtp: SmtpSettings;
};

export const DEFAULT_CONTACT: ContactSettings = {
  company: "RS Netzmontagen",
  owner: "Ramiz Selmani",
  phone: "+49 176 32240165",
  phoneRaw: "+4917632240165",
  email: "ramiz.selmani@gmx.de",
  street: "Gartenstraße 78/1",
  zip: "74076",
  city: "Heilbronn",
  hours: "Mo – Fr: 08:00 – 17:00 Uhr",
  hoursNote: "Telefon 24/7 erreichbar",
};

export const DEFAULT_DESIGN: DesignSettings = {
  accent: "#2fc14e",
  fontSize: 16,
  heroImageId: null,
  logoId: null,
};

export const DEFAULT_SEO: SeoSettings = { googleVerification: "", bingVerification: "" };

export const DEFAULT_SMTP: SmtpSettings = {
  host: "",
  port: 587,
  secure: false,
  user: "",
  pass: "",
  from: "",
  to: "",
};

export const DEFAULT_SETTINGS: Settings = {
  contact: DEFAULT_CONTACT,
  design: DEFAULT_DESIGN,
  seo: DEFAULT_SEO,
  smtp: DEFAULT_SMTP,
};

function merge<T extends object>(base: T, stored: unknown): T {
  if (!stored || typeof stored !== "object") return { ...base };
  const out = { ...base } as Record<string, unknown>;
  for (const [key, value] of Object.entries(stored as Record<string, unknown>)) {
    if (key in base && value !== undefined && value !== null) out[key] = value;
  }
  return out as T;
}

export async function getSettings(): Promise<Settings> {
  try {
    const rows = await prisma.setting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const design = merge(DEFAULT_DESIGN, map.get("design"));
    const accent = String(design.accent || DEFAULT_DESIGN.accent);
    design.accent = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : DEFAULT_DESIGN.accent;
    const size = Number(design.fontSize);
    design.fontSize = Number.isFinite(size) && size >= 14 && size <= 22 ? size : DEFAULT_DESIGN.fontSize;
    return {
      contact: merge(DEFAULT_CONTACT, map.get("contact")),
      design,
      seo: merge(DEFAULT_SEO, map.get("seo")),
      smtp: merge(DEFAULT_SMTP, map.get("smtp")),
    };
  } catch {
    return {
      contact: { ...DEFAULT_CONTACT },
      design: { ...DEFAULT_DESIGN },
      seo: { ...DEFAULT_SEO },
      smtp: { ...DEFAULT_SMTP },
    };
  }
}

export async function saveSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  await prisma.setting.upsert({
    where: { key },
    update: { value: value as object },
    create: { key, value: value as object },
  });
}
