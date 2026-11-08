/**
 * Single source of truth for contact details.
 *
 * Only confirmed details are filled in. Fields left as `null` are unpublished:
 * the UI hides them instead of guessing. Update this file when a detail is
 * confirmed; nothing else on the site needs to change.
 */

export type Founder = {
  name: string;
  email: string;
  /** Display format, e.g. "+91 98195 83837". */
  phone: string;
  /** International format, digits only, e.g. "919819583837". */
  whatsapp: string;
  /** Unpublished until confirmed. Rendered only when set. */
  role: string | null;
  /** Path under /public, e.g. "/team/virti.jpg". Falls back to initials. */
  photo: string | null;
  /** Modifier applied to the portrait frame, e.g. "virti" for `.fp-fig-virti`. */
  portrait?: string;
};

export const founders: Founder[] = [
  {
    name: "Virti Panchamia",
    email: "virtipanchamia25@gmail.com",
    phone: "+91 98195 83837",
    whatsapp: "919819583837",
    role: null,
    photo: "/team/virti-panchamia.png",
    // Transparent margin below the waist cutout is trimmed for display only.
    portrait: "virti",
  },
  {
    name: "Ved Mehta",
    email: "mehtaved12@gmail.com",
    phone: "+91 81040 96495",
    whatsapp: "918104096495",
    role: null,
    photo: "/team/ved123.png",
    portrait: "ved",
  },
];

/** Official shared studio address. Unconfirmed, so not published. */
export const OFFICIAL_EMAIL: string | null = null;

/** Founding year. Unconfirmed, so not published. */
export const FOUNDING_YEAR: number | null = null;

/** Shown next to founders when no shared address exists. */
export const REPLY_TIME = "Within 48 hours on business days";

export type Social = {
  label: string;
  href: string;
  icon: "linkedin" | "instagram" | "github" | "x";
};

/**
 * Studio social profiles. Empty until an account is confirmed; the footer
 * renders the column only when at least one URL is set here.
 */
export const socials: Social[] = [];

export const founderEmails = () => founders.map((f) => f.email);

export function mailtoAll(subject: string, body?: string): string {
  const params = new URLSearchParams({ subject });
  if (body) params.set("body", body);
  return `mailto:${founderEmails().join(",")}?${params.toString()}`;
}

export function whatsappLink(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function prettyPhone(number: string): string {
  const rest = number.replace(/^91/, "");
  return `+91 ${rest.slice(0, 5)} ${rest.slice(5)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
