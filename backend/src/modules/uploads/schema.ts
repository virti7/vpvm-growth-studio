import { z } from "zod";

export const uploadSchema = z.object({
  body: z.object({
    folder: z
      .string()
      .regex(/^[\w-]*$/, "Folder may only contain letters, numbers, dashes and underscores")
      .max(200)
      .optional(),
  }),
});

export type UploadInput = z.infer<typeof uploadSchema>["body"];
