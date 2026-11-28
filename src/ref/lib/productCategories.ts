// Ported from the reference (lib/productCategories.ts): the code is the reference's; only import paths differ.
export const PRODUCT_CATEGORIES = ["PESTICIDE", "FERTILIZER", "SEED", "OTHER"] as const;

export type ProductCategoryValue = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategoryValue, string> = {
  PESTICIDE: "Pesticide",
  FERTILIZER: "Fertilizer",
  SEED: "Seed",
  OTHER: "Other",
};
