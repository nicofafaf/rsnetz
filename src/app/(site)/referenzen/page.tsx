import { Reveal } from "@/components/site/Reveal";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";
import { getSiteData } from "@/lib/public";
import { pageMetadata } from "@/lib/page-meta";
import { mediaSrc } from "@/lib/media-url";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("referenzen", "/referenzen");
}

export default async function ReferencesPage() {
  const { t, references } = await getSiteData();

  const items = references.map((reference) => ({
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
      <section className="relative overflow-hidden bg-void pb-10 pt-36 sm:pb-12 sm:pt-44">
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow">{t("referenzen", "hero.kicker")}</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl md:text-7xl">
            {t("referenzen", "hero.title")}{" "}
            <span className="text-accent">{t("referenzen", "hero.titleAccent")}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base font-light leading-relaxed text-bone/80 sm:text-lg">
            {t("referenzen", "hero.lead")}
          </p>
        </div>
      </section>

      <section id="referenzen" className="relative scroll-mt-20 bg-steel py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow inline-block text-[0.6rem]">{t("referenzen", "section.kicker")}</span>
            <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
              {t("referenzen", "section.title")}{" "}
              <span className="text-accent">{t("referenzen", "section.titleAccent")}</span>
            </h2>
            <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">
              {t("referenzen", "section.text")}
            </p>
          </Reveal>
          <ReferenceGallery
            items={items}
            allLabel={t("referenzen", "filter.all")}
            emptyLabel={t("referenzen", "empty")}
          />
        </div>
      </section>
    </>
  );
}
