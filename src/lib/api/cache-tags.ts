/** Cache tags are defined once here and used by reads, actions and the revalidation webhook. */
export const TAGS = {
  categories: "categories",
  brands: "brands",
  products: "products",
  product: (slug: string) => `product:${slug}`,
  reviews: (productId: string) => `reviews:${productId}`,
  promotions: "promotions",
} as const;
