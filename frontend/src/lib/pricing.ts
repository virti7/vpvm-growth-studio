export const pricingOffers = {
  essential: { name: "Essential", price: "₹4,999", service: "Web Development" },
  growth: { name: "Growth", price: "₹8,999", service: "Web Development" },
  signature: { name: "Signature", price: "₹14,999", service: "Web Development" },
  voice: { name: "AI Voice Calling Agent", price: "Starting at ₹3,999", service: "AI Voice Agents" },
  seo: { name: "SEO & Search Optimisation", price: "Starting at ₹8,000", service: "SEO & Search Optimisation" },
  automation: { name: "Business Automation", price: "Custom pricing", service: "Business Automation" },
  software: { name: "Custom Software Development", price: "Custom quotation", service: "Custom Software" },
} as const;

export type PricingOfferId = keyof typeof pricingOffers;

export function getPricingOffer(value: string | null) {
  if (!value || !Object.prototype.hasOwnProperty.call(pricingOffers, value)) return null;
  return pricingOffers[value as PricingOfferId];
}
