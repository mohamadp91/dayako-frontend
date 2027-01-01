import { z } from "zod";

import { normalizeDigits } from "@/lib/format/normalize-fa";

import { cursorPage } from "./envelope.schema";

export const PRODUCT_SORTS = ["newest", "price_asc", "price_desc", "popular"] as const;
export const SEARCH_SORTS = ["relevance", ...PRODUCT_SORTS] as const;
export const PRODUCT_LABELS = ["newest", "popular", "best_seller"] as const;

export const categorySchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  slug: z.string(),
  name: z.string(),
  imageUrl: z.string().nullable(),
  position: z.number(),
  isActive: z.boolean(),
});
export const categoryDetailSchema = categorySchema.extend({
  children: z.array(categorySchema).default([]),
});
/** GET /categories and GET /brands return { items } (not a bare array). */
export const categoryListSchema = z.object({ items: z.array(categorySchema) });

export const brandSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  imageUrl: z.string().nullable(),
  position: z.number(),
  isActive: z.boolean(),
});
export const brandListSchema = z.object({ items: z.array(brandSchema) });

export const vehicleModelSchema = z.object({
  id: z.string(),
  brandId: z.string(),
  slug: z.string(),
  name: z.string(),
  /** Jalali years (1300-1500). */
  yearFrom: z.number(),
  yearTo: z.number().nullable(),
  isActive: z.boolean(),
});
export const vehicleModelListSchema = z.object({ items: z.array(vehicleModelSchema) });

export const productCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  discountPercent: z.number().nullable(),
  inStock: z.boolean(),
  imageUrl: z.string().nullable(),
  categoryId: z.string(),
  brandId: z.string().nullable(),
  labels: z.array(z.enum(PRODUCT_LABELS)),
});
export const productCursorPageSchema = cursorPage(productCardSchema);
export const productRelatedSchema = z.object({ items: z.array(productCardSchema) });

export const productDetailSchema = z.object({
  id: z.string(),
  slug: z.string(),
  sku: z.string(),
  partNumber: z.string().nullable(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  discountPercent: z.number().nullable(),
  inStock: z.boolean(),
  isUniversal: z.boolean(),
  labels: z.array(z.enum(PRODUCT_LABELS)),
  category: z.object({ id: z.string(), slug: z.string(), name: z.string() }),
  brand: z.object({ id: z.string(), slug: z.string(), name: z.string() }).nullable(),
  images: z.array(z.object({ id: z.string(), url: z.string() })),
  specs: z.array(z.object({ name: z.string(), value: z.string() })),
  fitments: z.array(
    z.object({
      vehicleModelId: z.string(),
      yearFrom: z.number(),
      yearTo: z.number(),
      modelName: z.string(),
      brandName: z.string(),
    }),
  ),
});

export const suggestSchema = z.object({
  products: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      price: z.number(),
      imageUrl: z.string().nullable(),
    }),
  ),
  categories: z.array(z.object({ slug: z.string(), name: z.string() }).passthrough()),
  brands: z.array(z.object({ slug: z.string(), name: z.string() }).passthrough()),
});

// URL state of list pages. Invalid values are dropped (never an error page).
const flag = z.preprocess(
  (v) => (v === "1" || v === "true" ? true : undefined),
  z.boolean().optional(),
);
const intParam = (min: number, max: number) =>
  z
    .preprocess(
      (v) =>
        v === undefined || v === ""
          ? undefined
          : Number(normalizeDigits(String(v)).replace(/[,٬\s]/g, "")),
      z.number().int().min(min).max(max).optional(),
    )
    .catch(undefined);
const slugParam = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(160)
  .optional()
  .catch(undefined);

export const listParamsSchema = z.object({
  q: z.string().trim().min(2).max(60).optional().catch(undefined),
  category: slugParam,
  brand: slugParam,
  minPrice: intParam(0, 2_000_000_000),
  maxPrice: intParam(0, 2_000_000_000),
  inStock: flag.catch(undefined),
  discounted: flag.catch(undefined),
  vehicleModelId: z.uuid().optional().catch(undefined),
  year: intParam(1300, 1500),
  label: z.enum(PRODUCT_LABELS).optional().catch(undefined),
  sort: z.enum(SEARCH_SORTS).optional().catch(undefined),
  cursor: z.string().max(400).optional().catch(undefined),
});
export type ListParams = z.infer<typeof listParamsSchema>;
