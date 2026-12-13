import { ContactSection } from "@/components/site/ContactSection";
import { getSiteData } from "@/lib/public";
import { pageMetadata } from "@/lib/page-meta";
import { mediaSrc } from "@/lib/media-url";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("kontakt", "/kontakt");
}

export default async function ContactPage() {
  const { t, settings, activeServices } = await getSiteData();

  return (
    <>
      <section className="relative overflow-hidden bg-void pb-10 pt-36 sm:pb-12 sm:pt-44">
        <div className="mesh-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow">{t("kontakt", "hero.kicker")}</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl md:text-7xl">
            {t("kontakt", "hero.title")}{" "}
            <span className="text-accent">{t("kontakt", "hero.titleAccent")}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base font-light leading-relaxed text-bone/80 sm:text-lg">
            {t("kontakt", "hero.lead")}
          </p>
        </div>
      </section>

      <ContactSection
        showIntro={false}
        kicker={t("kontakt", "hero.kicker")}
        title={t("kontakt", "hero.title")}
        titleAccent={t("kontakt", "hero.titleAccent")}
        text={t("kontakt", "hero.lead")}
        contact={settings.contact}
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
