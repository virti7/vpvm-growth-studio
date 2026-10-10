export interface Testimonial {
  id: string;
  client_name: string;
  company: string;
  designation: string;
  review: string;
  rating: number;
  image_url?: string;
  featured: boolean;
}
