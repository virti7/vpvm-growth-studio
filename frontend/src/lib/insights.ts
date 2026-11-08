export type InsightCategory =
  | "AI & Automation"
  | "Web Development"
  | "Business Growth"
  | "Product Development";

export const insightCategories: InsightCategory[] = [
  "AI & Automation",
  "Web Development",
  "Business Growth",
  "Product Development",
];

export type Insight = {
  slug: string;
  title: string;
  category: InsightCategory;
  excerpt: string;
  /** ISO date. */
  published: string;
  author: string;
  readingMinutes: number;
  featured?: boolean;
  body: string[];
};

/**
 * Intentionally empty. No article copy has been approved, so publishing
 * placeholder posts would mean inventing editorial work. Add real entries here
 * and the Work page picks them up automatically.
 */
export const insights: Insight[] = [];

export function getInsight(slug: string) {
  return insights.find((i) => i.slug === slug);
}
