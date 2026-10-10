import { z } from "zod";

const projectCategories = ["FITNESS", "FNB", "SAAS", "ECOMMERCE", "AI_AUTOMATION"] as const;

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    slug: z.string().min(1).max(200).optional(),
    category: z.enum(projectCategories),
    short_description: z.string().min(1).max(500),
    full_description: z.string().min(1),
    image_url: z.string().url(),
    website_url: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
    display_order: z.number().int().optional(),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    slug: z.string().min(1).max(200).optional(),
    category: z.enum(projectCategories).optional(),
    short_description: z.string().min(1).max(500).optional(),
    full_description: z.string().min(1).optional(),
    image_url: z.string().url().optional(),
    website_url: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
    display_order: z.number().int().optional(),
  }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>["body"];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>["body"];
