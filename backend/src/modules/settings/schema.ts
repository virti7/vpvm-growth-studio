import { z } from "zod";

export const updateSettingsSchema = z.object({
  body: z.object({
    site_name: z.string().min(1).optional(),
    hero_title: z.string().min(1).optional(),
    hero_subtitle: z.string().min(1).optional(),
    response_time: z.string().min(1).optional(),
    sites_shipped: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    linkedin_url: z.string().url().optional().or(z.literal("")),
    instagram_url: z.string().url().optional().or(z.literal("")),
    calendly_url: z.string().url().optional().or(z.literal("")),
  }),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>["body"];
