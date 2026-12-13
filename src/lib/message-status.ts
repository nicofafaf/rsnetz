export const STATUS_LABEL: Record<string, string> = {
  neu: "Neu",
  arbeit: "In Arbeit",
  erledigt: "Erledigt",
};

export const STATUS_VALUES = ["neu", "arbeit", "erledigt"] as const;

export function statusClass(status: string): string {
  if (status === "arbeit") return "badge-status--arbeit";
  if (status === "erledigt") return "badge-status--done";
  return "badge-status--neu";
}

export function phoneHref(phone: string): string | null {
  const raw = phone.trim();
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, "");
  return digits.length >= 5 ? `tel:${digits}` : null;
}

export function whatsappHref(phone: string, text: string): string | null {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 5) return null;
  const international = digits.startsWith("00") ? digits.slice(2) : digits.startsWith("0") ? `49${digits.slice(1)}` : digits;
  return `https://wa.me/${international}?text=${encodeURIComponent(text)}`;
}

export function mailHref(email: string, subject: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
