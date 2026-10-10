export interface Service {
  id: string;
  title: string;
  service_number: string;
  short_description: string;
  features: string[];
  image_url: string;
  highlighted: boolean;
  display_order: number;
}
