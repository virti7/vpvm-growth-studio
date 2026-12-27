export type Founder = {
  name: string;
  role: string | null;
  photo: string | null;
  portrait?: string;
};

export const founders: Founder[] = [
  {
    name: "Virti Panchamia",
    role: null,
    photo: "/team/virti-panchamia.png",
    portrait: "virti",
  },
  {
    name: "Ved Mehta",
    role: null,
    photo: "/team/ved123.png",
    portrait: "ved",
  },
];

export const FOUNDING_YEAR: number | null = null;
export const REPLY_TIME = "Within 48 hours on business days";

export function initials(name: string): string {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}
