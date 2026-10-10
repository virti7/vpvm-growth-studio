import { z } from "zod";

export const createPricingSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(100),
    description: z.string().min(1).max(500),
    price: z.number().min(0),
    billing_type: z.string().min(1),
    features: z.array(z.string()).min(1),
    cta_text: z.string().min(1),
    display_order: z.number().int().optional(),
  }),
});

export const updatePricingSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().min(1).max(500).optional(),
    price: z.number().min(0).optional(),
    billing_type: z.string().min(1).optional(),
    features: z.array(z.string()).min(1).optional(),
    cta_text: z.string().min(1).optional(),
    display_order: z.number().int().optional(),
  }),
});

export type CreatePricingInput = z.infer<typeof createPricingSchema>["body"];
export type UpdatePricingInput = z.infer<typeof updatePricingSchema>["body"];
