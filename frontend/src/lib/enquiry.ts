import { z } from "zod";
import { enquiryBudgets, enquiryServices, enquiryTimelines } from "./enquiry-options";
import { pricingOffers } from "./pricing";

const singleLine = (value: string) =>
  !Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });

export function validEnquiryPhone(value: string) {
  if (!value) return true;
  if (!/^[+\d\s().-]+$/.test(value)) return false;
  return /^\+?[1-9]\d{7,14}$/.test(value.replace(/[\s().-]/g, ""));
}

export const enquirySchema = z.object({
  requestId: z.string().uuid(),
  name: z.string().trim().min(1, "Please enter your name.").max(100).refine(singleLine),
  business: z.string().trim().max(150).refine(singleLine),
  email: z.string().trim().max(254).email("Please enter a valid email address.").refine(singleLine),
  phone: z.string().trim().max(40).refine(validEnquiryPhone, "Please enter a valid phone number with country code."),
  services: z.array(z.enum(enquiryServices)).min(1, "Please select a service.").max(enquiryServices.length)
    .refine((items) => new Set(items).size === items.length && (!items.includes("Not sure yet") || items.length === 1)),
  offer: z.union([z.enum(Object.keys(pricingOffers) as [keyof typeof pricingOffers, ...(keyof typeof pricingOffers)[]]), z.literal("")]),
  budget: z.union([z.enum(enquiryBudgets), z.literal("")]),
  timeline: z.union([z.enum(enquiryTimelines), z.literal("")]),
  description: z.string().trim().min(1, "Please describe your project.").max(4600),
  source: z.enum(["Home", "Contact"]),
  company_url: z.string().max(0),
}).strict();

export type Enquiry = z.infer<typeof enquirySchema>;
export type EnquiryFields = Omit<Enquiry, "requestId" | "services" | "offer" | "budget" | "timeline"> & {
  services: string[];
  offer: string;
  budget: string;
  timeline: string;
};

export const enquirySuccess = "Thank you! Your enquiry has been submitted. We'll get back to you within 48 hours on business days.";
export const enquiryFailure = "We couldn't send your enquiry. Please try again or contact us directly.";

export function enquiryFields(form: HTMLFormElement, services: string[], offer: string, source: Enquiry["source"]): EnquiryFields {
  const data = new FormData(form);
  const field = (name: string) => String(data.get(name) ?? "");
  return {
    name: field("name"), business: field("business"), email: field("email"),
    phone: field("whatsapp"), services, offer, budget: field("budget"),
    timeline: field("timeline"), description: field("description"), source,
    company_url: field("company_url"),
  };
}
