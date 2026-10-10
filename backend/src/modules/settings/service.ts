import { supabase } from "../../config/supabase";
import { notFound } from "../../utils/httpError";
import { UpdateSettingsInput } from "./schema";

export const settingsService = {
  async get() {
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .single();

    if (error) throw notFound("Settings not found");
    return data;
  },

  async update(input: UpdateSettingsInput) {
    const { data: existing } = await supabase
      .from("settings")
      .select("id")
      .limit(1)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from("settings")
        .update(input)
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    }

    const { data, error } = await supabase
      .from("settings")
      .insert({
        site_name: input.site_name || "VPVM Growth Studio",
        hero_title: input.hero_title || "",
        hero_subtitle: input.hero_subtitle || "",
        response_time: input.response_time || "< 24 hours",
        sites_shipped: input.sites_shipped || "0",
        email: input.email || "",
        phone: input.phone || "",
        ...input,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },
};
