export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  business_type?: string;
  message?: string;
  source: string;
  status: string;
  created_at: string;
}

export type LeadStatus = "NEW" | "CONTACTED" | "PROPOSAL_SENT" | "WON" | "LOST";
export type LeadSource = "HERO_CTA" | "CONTACT_PAGE" | "PRICING_PAGE" | "BOOK_CALL";
