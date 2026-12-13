import { Icon } from "@/components/Icon";
import { ContactForm } from "./ContactForm";
import type { ContactSettings } from "@/lib/settings";

type Props = {
  showIntro?: boolean;
  kicker: string;
  title: string;
  titleAccent: string;
  text: string;
  contact: ContactSettings;
  success: string;
  errorText: string;
  privacy: string;
  backgroundImage?: string;
};

export function ContactSection({
  showIntro = true,
  kicker,
  title,
  titleAccent,
  text,
  contact,
  success,
  errorText,
  privacy,
  backgroundImage,
}: Props) {
  return (
    <section id="kontakt" className="relative scroll-mt-20 overflow-hidden bg-void py-24 sm:py-32">
      {backgroundImage ? (
        <div
          className="section-overlay absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${backgroundImage}')`, filter: "brightness(0.25) saturate(0.9)" }}
        />
      ) : null}
      <div className="mesh-bg absolute inset-0 opacity-20" />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          {showIntro ? (
            <div className="max-w-2xl">
              <span className="eyebrow inline-block text-[0.6rem]">{kicker}</span>
              <h2 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.95] text-bone sm:text-5xl md:text-6xl">
                {title} <span className="text-accent">{titleAccent}</span>
              </h2>
              <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-ash">{text}</p>
            </div>
          ) : null}

          <div className={`${showIntro ? "mt-10 " : ""}space-y-5`}>
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-mist">
                <Icon name="phone" size={18} className="text-accent" />
              </span>
              <a href={`tel:${contact.phoneRaw}`} className="transition-colors hover:text-accent">
                <span className="font-mono text-sm text-bone/90">{contact.phone}</span>
              </a>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-mist">
                <Icon name="mail" size={18} className="text-accent" />
              </span>
              <a href={`mailto:${contact.email}`} className="transition-colors hover:text-accent">
                <span className="text-sm font-light text-bone/90">{contact.email}</span>
              </a>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-mist">
                <Icon name="map-pin" size={18} className="text-accent" />
              </span>
              <span className="text-sm font-light text-bone/90">
                {contact.street}, {contact.zip} {contact.city}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-mist">
                <Icon name="clock" size={18} className="text-accent" />
              </span>
              <span className="text-sm font-light text-bone/90">
                {contact.hours} · {contact.hoursNote}
              </span>
            </div>
          </div>
        </div>

        <ContactForm success={success} errorText={errorText} privacy={privacy} timestamp={Date.now()} />
      </div>
    </section>
  );
}
