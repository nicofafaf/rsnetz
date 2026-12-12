import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/site/Reveal";
import { getSiteData } from "@/lib/public";
import { pageMetadata } from "@/lib/page-meta";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("ueber-uns", "/uber-uns");
}

export default async function AboutPage() {
  const { t } = await getSiteData();

  return (
    <>
      <section className="relative overflow-hidden bg-void pb-20 pt-36 sm:pb-24 sm:pt-44">
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow">{t("ueber-uns", "hero.kicker")}</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl md:text-7xl">
            {t("ueber-uns", "hero.title")}{" "}
            <span className="text-accent">{t("ueber-uns", "hero.titleAccent")}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base font-light leading-relaxed text-bone/80 sm:text-lg">
            {t("ueber-uns", "hero.lead")}
          </p>
        </div>
      </section>

      <section className="bg-steel py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden border border-mist bg-iron">
              <Image
                src="/images/auffangnetz-stahlbau-personenauffangnetz.jpg"
                alt="Personenauffangnetz im Stahlbau"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden border border-mist bg-iron">
              <Image
                src="/images/fassadennetz-baustelle-mehrgeschossig.jpg"
                alt="Fassadennetz an einer mehrgeschossigen Baustelle"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden border border-mist bg-iron">
              <Image
                src="/images/sicherheitsnetz-halle-lichtdach.jpg"
                alt="Sicherheitsnetz unter einem Hallen-Lichtdach"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-semibold uppercase leading-tight text-bone sm:text-4xl">
              {t("ueber-uns", "body.title")}{" "}
              <span className="text-accent">{t("ueber-uns", "body.titleAccent")}</span>
            </h2>
            <div className="mt-6 space-y-5 text-sm font-light leading-relaxed text-ash sm:text-base">
              {t("ueber-uns", "body.text")
                .split(/\n{2,}/)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-void py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow">{t("ueber-uns", "why.kicker")}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold uppercase leading-tight text-bone sm:text-4xl">
            {t("ueber-uns", "why.title")}
          </h2>

          <div className="mt-10 grid gap-px border border-mist bg-mist sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n, index) => (
              <Reveal key={n} className="bg-iron p-7" delay={index * 70}>
                <span className="flex h-9 w-9 items-center justify-center bg-accent-dim">
                  <Icon name="check" size={18} className="text-accent" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold uppercase text-bone">
                  {t("global", `claim${n}.title`)}
                </h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-ash">{t("global", `claim${n}.text`)}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 flex flex-col items-start gap-4 border border-mist bg-iron p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-2xl font-semibold uppercase text-bone">{t("ueber-uns", "cta.title")}</h3>
              <p className="mt-2 text-sm font-light text-ash">{t("ueber-uns", "cta.text")}</p>
            </div>
            <Link
              href="/#kontakt"
              className="btn-arrow inline-flex items-center justify-center gap-2 bg-accent px-7 py-3.5 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void transition-colors hover:bg-accent-l"
            >
              {t("ueber-uns", "cta.button")} <Icon name="arrow-right" size={16} />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
