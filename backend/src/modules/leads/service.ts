import { supabase } from "../../config/supabase";
import { notFound } from "../../utils/httpError";
import { CreateLeadInput, UpdateLeadInput } from "./schema";

export const leadService = {
  async create(input: CreateLeadInput) {
    const { data, error } = await supabase
      .from("leads")
      .insert({ ...input, status: "NEW" })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async findAll() {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: UpdateLeadInput) {
    const { data: existing } = await supabase
      .from("leads")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Lead not found");

    const { data, error } = await supabase
      .from("leads")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },
};
