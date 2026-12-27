/** Public agency details and brand assets. Update these values in one place. */
export const brand = {
  name: "VPVM Agency",
  email: "vpvmagency@gmail.com",
  siteUrl: import.meta.env.VITE_SITE_URL?.replace(/\/+$/, "") || "",
  phones: [
    { display: "+91 8104096495" },
    { display: "+91 9819583837" },
  ],
  logo: "/brand/vpvm-wordmark.png",
  logoOnDark: "/brand/vpvm-wordmark-light.png",
  symbol: "/brand/vpvm-symbol.png",
} as const;

/** Convert a complete Indian mobile number to international digits. */
export function phoneDigits(phone: (typeof brand.phones)[number]): string {
  const digits = phone.display.replace(/\D/g, "");
  if (!/^91[6-9]\d{9}$/.test(digits)) throw new Error("Invalid agency phone number");
  return digits;
}

export function whatsappLink(): string {
  const message = "Hi VPVM Agency! I’m interested in your services and would like to discuss my business requirements. Could you please share more details?";
  const query = new URLSearchParams({ text: message });
  return `https://wa.me/${phoneDigits(brand.phones[0])}?${query.toString()}`;
}

export function mailtoAgency(subject: string, body?: string): string {
  const params = new URLSearchParams({ subject });
  if (body) params.set("body", body);
  return `mailto:${brand.email}?${params.toString()}`;
}
