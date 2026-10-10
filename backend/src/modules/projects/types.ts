export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  full_description: string;
  image_url: string;
  website_url?: string;
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}
