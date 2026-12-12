import { RichText } from "@/components/RichText";
import { getText } from "@/lib/texts";
import { pageMetadata } from "@/lib/page-meta";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("datenschutz", "/datenschutz");
}

export default async function PrivacyPage() {
  const [kicker, title, stand, body] = await Promise.all([
    getText("datenschutz", "hero.kicker"),
    getText("datenschutz", "hero.title"),
    getText("datenschutz", "stand"),
    getText("datenschutz", "body.text"),
  ]);

  return (
    <section className="relative overflow-hidden bg-void pb-24 pt-36 sm:pb-32 sm:pt-44">
      <div className="mesh-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <span className="eyebrow inline-block text-[0.6rem]">{kicker}</span>
        <h1 className="mt-4 font-display text-5xl font-semibold uppercase text-bone">{title}</h1>
        <p className="mt-4 text-sm font-light text-ash">{stand}</p>
        <div className="mt-10">
          <RichText text={body} />
        </div>
      </div>
    </section>
  );
}
