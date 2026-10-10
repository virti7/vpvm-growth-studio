import { supabase } from "../../config/supabase";
import { conflict, notFound } from "../../utils/httpError";
import { CreateProjectInput, UpdateProjectInput } from "./schema";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const projectService = {
  async findAll() {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },

  async findBySlug(slug: string) {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw notFound("Project not found");
    return data;
  },

  async create(input: CreateProjectInput) {
    const slug = input.slug || slugify(input.title);

    const { data: existing } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", slug)
      .single();

    if (existing) {
      throw conflict("A project with this title already exists");
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({ ...input, slug })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: UpdateProjectInput) {
    const { data: existing } = await supabase
      .from("projects")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Project not found");

    if (input.slug) {
      const { data: slugConflict } = await supabase
        .from("projects")
        .select("id")
        .eq("slug", input.slug)
        .neq("id", id)
        .single();

      if (slugConflict) {
        throw conflict("A project with this slug already exists");
      }
    }

    if (input.title && !input.slug) {
      input.slug = slugify(input.title);
    }

    const { data, error } = await supabase
      .from("projects")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async delete(id: string) {
    const { data: existing } = await supabase
      .from("projects")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) throw notFound("Project not found");

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
