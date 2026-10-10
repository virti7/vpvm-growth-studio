import { z } from "zod";

const leadSources = ["HERO_CTA", "CONTACT_PAGE", "PRICING_PAGE", "BOOK_CALL"] as const;
const leadStatuses = ["NEW", "CONTACTED", "PROPOSAL_SENT", "WON", "LOST"] as const;

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    email: z.string().email(),
    phone: z.string().optional(),
    company: z.string().optional(),
    business_type: z.string().optional(),
    message: z.string().optional(),
    source: z.enum(leadSources),
  }),
});

export const updateLeadSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.enum(leadStatuses).optional(),
  }),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>["body"];
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>["body"];
