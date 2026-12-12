import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/site/Reveal";
import { getSiteData } from "@/lib/public";
import { pageMetadata } from "@/lib/page-meta";
import { mediaSrc } from "@/lib/media-url";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("leistungen", "/leistungen");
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

export default async function ServicesPage() {
  const { t, activeServices } = await getSiteData();

  return (
    <>
      <section className="relative overflow-hidden bg-void pb-10 pt-36 sm:pb-12 sm:pt-44">
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow">{t("leistungen", "hero.kicker")}</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl md:text-7xl">
            {t("leistungen", "hero.title")}{" "}
            <span className="text-accent">{t("leistungen", "hero.titleAccent")}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base font-light leading-relaxed text-bone/80 sm:text-lg">
            {t("leistungen", "hero.lead")}
          </p>
        </div>
      </section>

      <section className="bg-steel py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-px border border-mist bg-mist sm:grid-cols-2 lg:grid-cols-4">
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
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/85 to-void/40" />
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
                  <h2 className="mt-7 font-display text-xl font-semibold uppercase leading-tight text-bone transition-colors duration-300 group-hover:text-accent">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm font-light leading-relaxed text-ash">{service.excerpt}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
