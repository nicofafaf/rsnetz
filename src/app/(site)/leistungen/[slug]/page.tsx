import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/site/Reveal";
import { getService, getSiteData } from "@/lib/public";
import { mediaSrc } from "@/lib/media-url";
import { absolute } from "@/lib/site-url";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service || !service.active) return { title: "Leistung nicht gefunden" };
  const title = service.metaTitle || service.title;
  const description = service.metaDescription || service.excerpt;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/leistungen/${service.slug}` },
    openGraph: { title, description, url: `/leistungen/${service.slug}` },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [service, data] = await Promise.all([getService(slug), getSiteData()]);
  if (!service || !service.active) notFound();

  const { t, activeServices, settings } = data;
  const others = activeServices.filter((item) => item.id !== service.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.excerpt,
    url: absolute(`/leistungen/${service.slug}`),
    areaServed: { "@type": "Country", name: "Deutschland" },
    provider: {
      "@type": "LocalBusiness",
      name: settings.contact.company,
      telephone: settings.contact.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.contact.street,
        postalCode: settings.contact.zip,
        addressLocality: settings.contact.city,
        addressCountry: "DE",
      },
    },
  };

  return (
    <>
      <section className="relative overflow-hidden bg-void pb-10 pt-36 sm:pb-12 sm:pt-44">
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <nav className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ash">
            <Link className="transition-colors hover:text-accent" href="/leistungen">
              {t("leistungen", "detail.back")}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone/70">{service.title}</span>
          </nav>
          <h1 className="max-w-3xl font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl md:text-7xl">
            {service.title}
          </h1>
          <p className="mt-7 max-w-2xl text-base font-light leading-relaxed text-bone/80 sm:text-lg">
            {service.excerpt}
          </p>
        </div>
      </section>

      <section className="bg-steel py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden border border-mist bg-iron">
            {service.image ? (
              <Image
                src={mediaSrc(service.image.filename)}
                alt={service.image.alt || service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : null}
          </div>
          <div>
            <div className="space-y-5 text-sm font-light leading-relaxed text-ash sm:text-base">
              {service.body.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <Link
              href="/#kontakt"
              className="btn-arrow cta-glow mt-8 inline-flex items-center justify-center gap-2 bg-accent px-7 py-3.5 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void hover:bg-accent-l"
            >
              {t("leistungen", "detail.request")} <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-void py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="font-display text-2xl font-semibold uppercase text-bone sm:text-3xl">
            {t("leistungen", "detail.other")}
          </h2>
          <div className="mt-8 grid gap-px border border-mist bg-mist sm:grid-cols-2 lg:grid-cols-3">
            {others.map((item, index) => (
              <Reveal key={item.id} className="bg-iron p-7" delay={index * 70}>
                <Link href={`/leistungen/${item.slug}`} className="group block">
                  <h3 className="font-display text-lg font-semibold uppercase text-bone transition-colors group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-ash">{item.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-accent">
                    {t("leistungen", "detail.cta")} <Icon name="arrow-right" size={14} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
