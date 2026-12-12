import path from "node:path";
import fs from "node:fs/promises";
import sharp from "sharp";
import { prisma } from "./db";
import { DEFAULTS, PAGES } from "./content";

type SeedImage = { file: string; alt: string };

const IMAGES: SeedImage[] = [
  { file: "auffangnetz-dachrand-blauer-himmel.jpg", alt: "Grünes Auffangnetz über einem Flachdach unter blauem Himmel" },
  { file: "auffangnetz-hallendach-industrie.jpg", alt: "Auffangnetz unter dem Dach einer Industriehalle" },
  { file: "auffangnetz-stahlbau-personenauffangnetz.jpg", alt: "Personenauffangnetz in einer Stahlkonstruktion" },
  { file: "dachfangnetz-neubau-dachstuhl.jpg", alt: "Dachfangnetz über einem Dachstuhl im Neubau" },
  { file: "fassadennetz-baustelle-mehrgeschossig.jpg", alt: "Fassadennetz an einem mehrgeschossigen Neubau" },
  { file: "fassadenschutznetz-hochhaus.jpg", alt: "Fassadenschutznetz an einem Hochhaus" },
  { file: "lichtbandsicherung-durchsturzsicherung.jpg", alt: "Durchsturzsicherung an einem Lichtband" },
  { file: "sicherheitsnetz-halle-lichtdach.jpg", alt: "Sicherheitsnetz unter dem Lichtdach einer Halle" },
  { file: "sicherheitsnetz-stahldach-halle.jpg", alt: "Sicherheitsnetz auf dem Stahldach einer Halle" },
  { file: "hero-poster.jpg", alt: "Sicherheitsnetz über einer Halle" },
  { file: "rs-logo-nav.png", alt: "RS Netzmontagen" },
];

const HERO_IMAGE = "auffangnetz-dachrand-blauer-himmel.jpg";
const LOGO_IMAGE = "rs-logo-nav.png";

type SeedService = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
};

const SERVICES: SeedService[] = [
  {
    slug: "auffangnetze",
    title: "Auffangnetze für Baustellen",
    excerpt: "Personenauffangnetze nach EN 1263-1 und EN 1263-2 als zuverlässige Absturzsicherung.",
    body:
      "Personenauffangnetze sind die Absturzsicherung für Rohbau, Stahlbau und Montage. Wir montieren normgerechte Netze nach EN 1263-1 und EN 1263-2 – auch dort, wo ein Gerüst zu aufwendig wäre.\n\nNetzgröße, Befestigung und Sturzraum richten sich nach Bauwerk und Arbeitshöhe. Wir legen die Montage danach aus und arbeiten mit Industriekletterern, wo der Zugang mit Gerüst zu lange dauern würde.\n\nAbbau und Umsetzen auf die nächste Baustelle gehören dazu.",
    image: "auffangnetz-stahlbau-personenauffangnetz.jpg",
  },
  {
    slug: "sicherheitsnetze-daecher-hallen",
    title: "Sicherheitsnetze für Dächer & Hallen",
    excerpt: "Schutznetze für Dächer und Hallenstrukturen – schnell montiert, dauerhaft gesichert.",
    body:
      "Auf Hallendächern, Lichtkuppeln und Tragwerken sichern Netze Menschen bei Wartung und Montage. Wir montieren Schutznetze, die zu Statik und Nutzung der Halle passen.\n\nDer Zugang erfolgt mit Industriekletterern direkt am Bauwerk. Das spart Gerüst, Aufbauzeit und Platz auf dem Gelände. Netz und Befestigung stimmen wir mit der Tragwerksplanung ab.",
    image: "sicherheitsnetz-stahldach-halle.jpg",
  },
  {
    slug: "schutznetze-industrie",
    title: "Schutznetze für Industrie & Lager",
    excerpt: "Lösungen für Industrie- und Lageranlagen zum Schutz von Personen und Gütern.",
    body:
      "In Lager und Produktion schützen Netze vor herabfallenden Teilen, sichern Regalbögen und trennen Verkehrswege. Maße und Befestigung passen wir an die Anlage an.\n\nMontagezeiten und Zugänge stimmen wir mit der Betriebsleitung ab, damit der Betrieb weiterläuft.",
    image: "sicherheitsnetz-halle-lichtdach.jpg",
  },
  {
    slug: "fassadenschutz",
    title: "Fassadenschutz & Staubschutznetze",
    excerpt: "Dichte Staubschutznetze für Fassaden und Baustellen – Schutz für Objekt und Umgebung.",
    body:
      "Bei Sanierung und Abbruch halten Staubschutznetze Schmutz und Staub am Gebäude. Wir spannen sie über Fassaden, Gerüste und Innenhöfe.\n\nFassadennetze schützen außerdem Passanten und Nachbargebäude. Netzgewebe und Befestigung wählen wir nach Bauweise und Windlast.",
    image: "fassadenschutznetz-hochhaus.jpg",
  },
  {
    slug: "vogelschutznetze",
    title: "Vogelschutznetze",
    excerpt: "Feinmaschige Netze für Gebäude, Dächer und Fassaden – diskret und dauerhaft.",
    body:
      "Vogelschutznetze halten Tauben und andere Vögel von Nischen, Dachrändern und Fassaden fern. Das feine Gewebe fällt kaum auf.\n\nWir spannen das Netz straff und befestigen es dauerhaft, damit es auch über Jahre seine Form hält.",
    image: "auffangnetz-hallendach-industrie.jpg",
  },
  {
    slug: "neubau-schutzsysteme",
    title: "Neubau-Schutzsysteme",
    excerpt: "Komplette Absturzsicherung für Neubauprojekte – von der Planung bis zur Montage.",
    body:
      "Für Neubauprojekte planen wir die Absturzsicherung von Anfang an mit: Auffangnetze, Seitenschutz und Sicherungspunkte für den Bauablauf.\n\nWir montieren etappenweise mit, damit jede Bauphase gesichert ist. Änderungen im Ablauf setzen wir kurzfristig um.",
    image: "dachfangnetz-neubau-dachstuhl.jpg",
  },
  {
    slug: "lichtbandmontage",
    title: "Lichtbandmontage",
    excerpt: "Montage von Lichtbändern und Dachoberlichtern mit Industriekletterern.",
    body:
      "Lichtbänder und Dachoberlichter lassen sich mit Industriekletterern ohne Gerüst montieren. Das ist auf Dächern mit begrenzter Fläche und bei laufendem Betrieb besonders sinnvoll.\n\nWir montieren die Lichtbänder und sichern die Öffnungen während der Arbeiten gegen Durchsturz. Die Montage erfolgt nach Vorgabe des Herstellers.",
    image: "lichtbandsicherung-durchsturzsicherung.jpg",
  },
  {
    slug: "arbeitsplattformnetze",
    title: "Arbeitsplattformnetze",
    excerpt: "Sichere Arbeitsplattformen in der Höhe – ohne aufwendiges Gerüst.",
    body:
      "Arbeitsplattformnetze schaffen eine sichere Fläche für Arbeiten an Dach, Fassade und Tragwerk. Sie sind schnell gespannt und lassen sich versetzen.\n\nWir prüfen Befestigung und Durchhang und montieren so, dass die Plattform sicher begehbar bleibt.",
    image: "auffangnetz-dachrand-blauer-himmel.jpg",
  },
];

const REFERENCES: { project: string; category: string; image: string }[] = [
  { project: "Auffangnetz, Stahlbau", category: "Auffangnetze", image: "auffangnetz-stahlbau-personenauffangnetz.jpg" },
  { project: "Dachrand, Flachdach", category: "Auffangnetze", image: "auffangnetz-dachrand-blauer-himmel.jpg" },
  { project: "Hallendach, Montage", category: "Auffangnetze", image: "auffangnetz-hallendach-industrie.jpg" },
  { project: "Hochhaus, Fassade", category: "Fassadenschutznetze", image: "fassadenschutznetz-hochhaus.jpg" },
  { project: "Mehrgeschossiger Neubau", category: "Fassadenschutznetze", image: "fassadennetz-baustelle-mehrgeschossig.jpg" },
  { project: "Stahldach, Halle", category: "Dach & Halle", image: "sicherheitsnetz-stahldach-halle.jpg" },
  { project: "Halle mit Lichtdach", category: "Dach & Halle", image: "sicherheitsnetz-halle-lichtdach.jpg" },
  { project: "Dachstuhl, Neubau", category: "Neubau", image: "dachfangnetz-neubau-dachstuhl.jpg" },
  { project: "Lichtband, Durchsturzsicherung", category: "Lichtbandsicherung", image: "lichtbandsicherung-durchsturzsicherung.jpg" },
];

let seedPromise: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error("Initiale Inhalte konnten nicht angelegt werden:", error);
    });
  }
  return seedPromise;
}

async function copySeedImage(file: string) {
  const targetName = `seed/${file}`;
  const root = process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.join(process.cwd(), "uploads");
  const target = path.join(root, "seed", file);
  try {
    await fs.access(target);
  } catch {
    const source = path.join(process.cwd(), "public", "images", file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(source, target);
  }
  return targetName;
}

async function imageSize(filename: string) {
  try {
    const meta = await sharp(path.join(process.cwd(), "public", "images", filename)).metadata();
    return { width: meta.width ?? 0, height: meta.height ?? 0 };
  } catch {
    return { width: 0, height: 0 };
  }
}

async function runSeed() {
  const marker = await prisma.setting.findUnique({ where: { key: "seed" } });
  if (marker) return;

  const textCount = await prisma.contentText.count();
  if (textCount === 0) {
    const rows = PAGES.flatMap((page) =>
      page.sections.flatMap((section) =>
        section.fields.map((field) => ({ page: page.id, key: field.key, value: field.value }))
      )
    );
    await prisma.contentText.createMany({ data: rows, skipDuplicates: true });
  }

  const imageIds = new Map<string, string>();
  for (const image of IMAGES) {
    const existing = await prisma.media.findFirst({ where: { originalName: image.file } });
    if (existing) {
      imageIds.set(image.file, existing.id);
      continue;
    }
    const filename = await copySeedImage(image.file);
    const size = await imageSize(image.file);
    const created = await prisma.media.create({
      data: {
        filename,
        originalName: image.file,
        alt: image.alt,
        mime: image.file.endsWith(".png") ? "image/png" : "image/jpeg",
        width: size.width,
        height: size.height,
      },
    });
    imageIds.set(image.file, created.id);
  }

  if ((await prisma.service.count()) === 0) {
    await prisma.service.createMany({
      data: SERVICES.map((service, index) => ({
        slug: service.slug,
        title: service.title,
        excerpt: service.excerpt,
        body: service.body,
        imageId: imageIds.get(service.image) ?? null,
        metaTitle: `${service.title} | RS Netzmontagen`,
        metaDescription: service.excerpt,
        sortOrder: index,
        active: true,
      })),
    });
  }

  if ((await prisma.reference.count()) === 0) {
    await prisma.reference.createMany({
      data: REFERENCES.map((reference, index) => ({
        project: reference.project,
        category: reference.category,
        imageId: imageIds.get(reference.image) ?? null,
        sortOrder: index,
      })),
    });
  }

  const design = await prisma.setting.findUnique({ where: { key: "design" } });
  const current = (design?.value ?? {}) as Record<string, unknown>;
  await prisma.setting.upsert({
    where: { key: "design" },
    update: {
      value: {
        ...current,
        heroImageId: current.heroImageId ?? imageIds.get(HERO_IMAGE) ?? null,
        logoId: current.logoId ?? imageIds.get(LOGO_IMAGE) ?? null,
      },
    },
    create: {
      key: "design",
      value: {
        accent: "#2fc14e",
        fontSize: 16,
        heroImageId: imageIds.get(HERO_IMAGE) ?? null,
        logoId: imageIds.get(LOGO_IMAGE) ?? null,
      },
    },
  });

  await prisma.setting.create({ data: { key: "seed", value: { version: 1 } } });
}

export const SEED_IMAGE_NAMES = IMAGES.map((i) => i.file);
export const CONTENT_DEFAULTS = DEFAULTS;
