import { supabase } from "../../config/supabase";
import { notFound } from "../../utils/httpError";
import { CreatePricingInput, UpdatePricingInput } from "./schema";

export const pricingService = {
  async findAll() {
    const { data, error } = await supabase
      .from("pricing_plans")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },

  async create(input: CreatePricingInput) {
    const { data, error } = await supabase
      .from("pricing_plans")
      .insert(input)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: UpdatePricingInput) {
    const { data: existing } = await supabase
      .from("pricing_plans")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Pricing plan not found");

    const { data, error } = await supabase
      .from("pricing_plans")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async delete(id: string) {
    const { data: existing } = await supabase
      .from("pricing_plans")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Pricing plan not found");

    const { error } = await supabase.from("pricing_plans").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
