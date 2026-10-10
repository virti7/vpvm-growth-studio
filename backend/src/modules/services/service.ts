import { supabase } from "../../config/supabase";
import { notFound } from "../../utils/httpError";
import { CreateServiceInput, UpdateServiceInput } from "./schema";

export const serviceService = {
  async findAll() {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },

  async create(input: CreateServiceInput) {
    const { data, error } = await supabase
      .from("services")
      .insert(input)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: UpdateServiceInput) {
    const { data: existing } = await supabase
      .from("services")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Service not found");

    const { data, error } = await supabase
      .from("services")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async delete(id: string) {
    const { data: existing } = await supabase
      .from("services")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Service not found");

    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
