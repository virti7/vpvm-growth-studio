import { supabase } from "../../config/supabase";

const BUCKET_NAME = "website-assets";

export const uploadService = {
  async uploadImage(file: Express.Multer.File, folder?: string) {
    const safeName = file.originalname.replace(/[^\w.-]+/g, "-");
    const prefix = folder ? `${folder.replace(/^\/+|\/+$/g, "")}/` : "";
    const fileName = `${prefix}${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

    return { url: data.publicUrl };
  },
};
