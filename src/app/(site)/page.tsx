import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/site/Reveal";
import { NetFinder } from "@/components/site/NetFinder";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";
import { ContactSection } from "@/components/site/ContactSection";
import { getSiteData } from "@/lib/public";
import { pageMetadata } from "@/lib/page-meta";
import { mediaSrc } from "@/lib/media-url";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("start", "/");
}

const SERVICE_ICONS: Record<string, string> = {
  auffangnetze: "shield",
  "sicherheitsnetze-daecher-hallen": "building2",
  "schutznetze-industrie": "warehouse",
  fassadenschutz: "layers",
  vogelschutznetze: "bird",
  "neubau-schutzsysteme": "construction",
  lichtbandmontage: "sun",
  arbeitsplattformnetze: "grid3x3",
};

const TRUST_ICONS = ["circle-check", "globe", "clock", "trending-up"];

const FINDER_OPTIONS = [
  { label: "Baustelle / Neubau", icon: "construction", slug: "auffangnetze" },
  { label: "Dach", icon: "house", slug: "sicherheitsnetze-daecher-hallen" },
  { label: "Fassade", icon: "building2", slug: "fassadenschutz" },
  { label: "Halle / Industrie", icon: "warehouse", slug: "schutznetze-industrie" },
  { label: "Lichtband", icon: "sun", slug: "lichtbandmontage" },
];

export default async function HomePage() {
  const { t, activeServices, references, settings, hero } = await getSiteData();
  const contact = settings.contact;
  const poster = hero ? mediaSrc(hero.filename) : "/images/hero-poster.jpg";

  const finderServices = activeServices.map((service) => ({
    slug: service.slug,
    title: service.title,
    excerpt: service.excerpt,
    image: service.image
      ? { src: mediaSrc(service.image.filename), alt: service.image.alt || service.title }
      : null,
  }));

  const galleryItems = references.map((reference) => ({
    id: reference.id,
    category: reference.category,
    project: reference.project,
    location: reference.location,
    year: reference.year,
    image: reference.image
      ? { src: mediaSrc(reference.image.filename), alt: reference.image.alt || reference.project }
      : null,
  }));

  return (
    <>
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          tabIndex={-1}
          poster={poster}
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ filter: "brightness(0.6) saturate(1.1) contrast(1.05)" }}
        >
          <source src="/videos/hero-loop.mp4" type="video/mp4" />
        </video>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(12,12,13,0.98) 0%, rgba(12,12,13,0.65) 28%, rgba(12,12,13,0.20) 60%, rgba(12,12,13,0.50) 100%)",
          }}
        />
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 sm:px-8">
          <Reveal as="span" className="eyebrow inline-block text-[0.65rem]">
            {t("start", "hero.kicker")}
          </Reveal>
          <h1 className="mt-6 font-display text-6xl font-semibold uppercase leading-[0.88] text-bone sm:text-7xl md:text-8xl lg:text-8xl">
            <Reveal as="span" className="block" delay={80}>
              {t("start", "hero.title1")}
            </Reveal>
            <Reveal as="span" className="block text-gradient-accent text-glow-accent" delay={180}>
              {t("start", "hero.title2")}
            </Reveal>
          </h1>
          <Reveal as="p" className="mt-7 max-w-xl text-base font-light leading-relaxed text-bone/80 sm:text-lg" delay={280}>
            {t("start", "hero.lead")}
          </Reveal>
          <Reveal className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center" delay={360}>
            <Link
              href="#kontakt"
              className="btn-arrow cta-glow inline-flex items-center justify-center gap-2 bg-accent px-8 py-4 pr-10 font-display text-sm font-semibold uppercase tracking-wide text-void hover:bg-accent-l"
            >
              {t("start", "hero.cta1")} <Icon name="arrow-right" size={16} />
            </Link>
            <a
              href={`tel:${contact.phoneRaw}`}
              className="inline-flex items-center justify-center gap-2 border border-mist px-8 py-4 font-mono text-sm text-bone transition-colors hover:border-accent hover:text-accent"
            >
              <Icon name="phone" size={16} /> {contact.phone}
            </a>
          </Reveal>
          <Reveal as="ul" className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3" delay={440}>
            {[1, 2, 3].map((n) => (
              <li
                key={n}
                className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-bone/70"
              >
                <Icon
                  name={n === 1 ? "shield-check" : n === 2 ? "map-pin" : "clock"}
                  size={15}
                  className="text-accent"
                />
                {t("start", `hero.trust${n}`)}
              </li>
            ))}
          </Reveal>
        </div>
        <div aria-hidden="true" className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-ash">
          <Icon name="chevron-down" size={22} className="animate-bounce" />
        </div>
      </section>

      <section className="border-y border-mist bg-steel">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 py-2 sm:px-8 md:grid-cols-4">
          {[1, 2, 3, 4].map((n, index) => (
            <Reveal
              key={n}
              className="group flex items-center gap-4 px-4 py-6 transition-colors duration-300 hover:bg-iron/50"
              delay={index * 70}
            >
              <Icon
                name={TRUST_ICONS[index]}
                size={26}
                className="shrink-0 text-accent transition-transform duration-300 group-hover:scale-110"
              />
              <div>
                <div className="font-mono text-2xl font-bold text-bone">{t("start", `stats.value${n}`)}</div>
                <div className="text-xs font-light text-ash">{t("start", `stats.label${n}`)}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="leistungen" className="relative scroll-mt-20 bg-void py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow inline-block text-[0.6rem]">{t("start", "services.kicker")}</span>
            <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
              {t("start", "services.title")} <span className="text-accent">{t("start", "services.titleAccent")}</span>
            </h2>
            <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">{t("start", "services.text")}</p>
          </Reveal>

          <div className="mt-14 grid gap-px border border-mist bg-mist sm:grid-cols-2 lg:grid-cols-4">
            {activeServices.map((service, index) => (
              <Reveal
                key={service.id}
                as="article"
                className="aaa-card group relative min-h-[300px] cursor-pointer overflow-hidden bg-iron p-7"
                delay={(index % 4) * 80}
              >
                <Link href={`/leistungen/${service.slug}`} className="absolute inset-0 z-20" aria-label={service.title}>
                  <span className="sr-only">{service.title}</span>
                </Link>
                {service.image ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.05]"
                    style={{ backgroundImage: `url('${mediaSrc(service.image.filename)}')` }}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/85 to-void/40 transition-colors duration-300" />
                <span className="card-scan" />
                <div className="absolute inset-0 border border-transparent transition-colors duration-300 group-hover:border-accent" />
                <div className="relative z-10 flex h-full flex-col justify-end">
                  <div className="absolute right-0 top-0 flex w-full items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center border border-mist bg-void/60 backdrop-blur-sm">
                      <Icon name={SERVICE_ICONS[service.slug] ?? "shield"} size={22} className="text-accent" />
                    </span>
                    <Icon
                      name="arrow-up-right"
                      size={18}
                      className="text-ash opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  </div>
                  <h3 className="mt-7 font-display text-xl font-semibold uppercase leading-tight text-bone transition-colors duration-300 group-hover:text-accent">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-ash">{service.excerpt}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="netz-finder" className="relative scroll-mt-20 bg-steel py-24 sm:py-32">
        <div className="mesh-bg absolute inset-0 opacity-30" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <Reveal className="max-w-2xl">
              <span className="eyebrow inline-block text-[0.6rem]">{t("start", "finder.kicker")}</span>
              <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
                {t("start", "finder.title")}{" "}
                <span className="text-accent">{t("start", "finder.titleAccent")}</span>
              </h2>
              <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">{t("start", "finder.text1")}</p>
            </Reveal>
            <Reveal as="p" className="mt-6 max-w-md text-sm font-light leading-relaxed text-ash" delay={100}>
              {t("start", "finder.text2")}
            </Reveal>
          </div>
          <Reveal scale>
            <NetFinder
              services={finderServices}
              options={FINDER_OPTIONS}
              badge={t("start", "finder.badge")}
              question={t("start", "finder.question")}
              cta={t("start", "finder.cta")}
            />
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-steel py-24 sm:py-32">
        <div
          className="section-overlay absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/sicherheitsnetz-halle-lichtdach.jpg')",
            filter: "brightness(0.3) saturate(0.9)",
          }}
        />
        <div className="mesh-bg absolute inset-0 opacity-30" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-2 gap-y-12 px-5 sm:px-8 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n, index) => (
            <Reveal key={n} className="flex flex-col items-center text-center" delay={index * 90}>
              <span className="text-glow-accent font-mono text-5xl font-bold text-accent sm:text-6xl">
                {t("start", `stats.value${n}`)}
              </span>
              <span className="mt-4 h-px w-10 bg-accent/50" />
              <p className="mt-3 text-xs font-medium uppercase tracking-wider text-bone/70 sm:text-sm">
                {t("start", `stats.label${n}`)}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="ueber-uns" className="relative scroll-mt-20 bg-void py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <Reveal className="max-w-2xl">
              <span className="eyebrow inline-block text-[0.6rem]">{t("start", "about.kicker")}</span>
              <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
                {t("start", "about.title")} <span className="text-accent">{t("start", "about.titleAccent")}</span>
              </h2>
              <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">{t("start", "about.text")}</p>
            </Reveal>

            <div className="mt-9 grid gap-px border border-mist bg-mist sm:grid-cols-2">
              {[1, 2, 3, 4].map((n, index) => (
                <Reveal key={n} className="bg-iron p-5" delay={index * 70}>
                  <h3 className="font-display text-base font-semibold uppercase text-accent">
                    {t("global", `claim${n}.title`)}
                  </h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-ash">{t("global", `claim${n}.text`)}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal className="relative grid grid-cols-2 gap-4" scale>
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden border border-mist bg-iron">
              <Image
                src="/images/sicherheitsnetz-stahldach-halle.jpg"
                alt="Sicherheitsnetz auf einer Stahlhalle"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void/70 to-transparent" />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden border border-mist bg-iron">
              <Image
                src="/images/fassadenschutznetz-hochhaus.jpg"
                alt="Fassadenschutznetz an einem Hochhaus"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative flex aspect-[4/3] flex-col justify-center border border-mist bg-iron p-6">
              <div className="font-mono text-4xl font-bold text-accent">{t("start", "stats.value1")}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-bone/80">Projekte sicher abgeschlossen</div>
              <div className="mt-4 font-mono text-2xl font-bold text-accent">{t("start", "stats.value4")}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-bone/80">Jahre Erfahrung</div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="referenzen" className="relative scroll-mt-20 bg-steel py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow inline-block text-[0.6rem]">{t("start", "references.kicker")}</span>
            <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
              {t("start", "references.title")}{" "}
              <span className="text-accent">{t("start", "references.titleAccent")}</span>
            </h2>
            <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">
              {t("start", "references.text")}
            </p>
          </Reveal>
          <ReferenceGallery
            items={galleryItems}
            allLabel={t("referenzen", "filter.all")}
            emptyLabel={t("referenzen", "empty")}
          />
        </div>
      </section>

      <ContactSection
        kicker={t("start", "contact.kicker")}
        title={t("start", "contact.title")}
        titleAccent={t("start", "contact.titleAccent")}
        text={t("start", "contact.text")}
        contact={contact}
        success={t("kontakt", "form.success")}
        errorText={t("kontakt", "form.error")}
        privacy={t("kontakt", "form.privacy")}
        backgroundImage={
          activeServices[0]?.image ? mediaSrc(activeServices[0].image.filename) : undefined
        }
      />
    </>
  );
}
