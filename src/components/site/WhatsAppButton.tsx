import { Icon } from "@/components/Icon";

export function WhatsAppButton({ phoneRaw }: { phoneRaw: string }) {
  const number = phoneRaw.replace(/[^\d]/g, "");
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent("Hallo RS Netzmontagen, ich habe eine Frage zu einem Projekt.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Per WhatsApp schreiben"
      className="glow-accent fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-void transition-transform duration-300 hover:scale-105 hover:bg-accent-l"
    >
      <Icon name="whatsapp" size={26} />
    </a>
  );
}
