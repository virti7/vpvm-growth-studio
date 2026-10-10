export interface PricingPlan {
  id: string;
  title: string;
  description: string;
  price: number;
  billing_type: string;
  features: string[];
  cta_text: string;
  display_order: number;
}
