import { supabase } from "../../config/supabase";
import { notFound } from "../../utils/httpError";
import { CreateTestimonialInput, UpdateTestimonialInput } from "./schema";

export const testimonialService = {
  async findAll() {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*");

    if (error) throw new Error(error.message);
    return data;
  },

  async create(input: CreateTestimonialInput) {
    const { data, error } = await supabase
      .from("testimonials")
      .insert(input)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: UpdateTestimonialInput) {
    const { data: existing } = await supabase
      .from("testimonials")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Testimonial not found");

    const { data, error } = await supabase
      .from("testimonials")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async delete(id: string) {
    const { data: existing } = await supabase
      .from("testimonials")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Testimonial not found");

    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
