import { z } from "zod";

export const createServiceSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    service_number: z.string().min(1),
    short_description: z.string().min(1).max(500),
    features: z.array(z.string()).min(1),
    image_url: z.string().url(),
    highlighted: z.boolean().optional(),
    display_order: z.number().int().optional(),
  }),
});

export const updateServiceSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    service_number: z.string().min(1).optional(),
    short_description: z.string().min(1).max(500).optional(),
    features: z.array(z.string()).min(1).optional(),
    image_url: z.string().url().optional(),
    highlighted: z.boolean().optional(),
    display_order: z.number().int().optional(),
  }),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>["body"];
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>["body"];
