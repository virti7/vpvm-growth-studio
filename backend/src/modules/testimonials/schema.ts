import { z } from "zod";

export const createTestimonialSchema = z.object({
  body: z.object({
    client_name: z.string().min(1).max(100),
    company: z.string().min(1).max(200),
    designation: z.string().min(1).max(100),
    review: z.string().min(1).max(2000),
    rating: z.number().int().min(1).max(5),
    image_url: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
  }),
});

export const updateTestimonialSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    client_name: z.string().min(1).max(100).optional(),
    company: z.string().min(1).max(200).optional(),
    designation: z.string().min(1).max(100).optional(),
    review: z.string().min(1).max(2000).optional(),
    rating: z.number().int().min(1).max(5).optional(),
    image_url: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
  }),
});

export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>["body"];
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>["body"];
