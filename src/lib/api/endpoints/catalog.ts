import "server-only";

import {
  brandListSchema,
  brandSchema,
  categoryDetailSchema,
  categoryListSchema,
  productCursorPageSchema,
  productDetailSchema,
  productRelatedSchema,
  vehicleModelListSchema,
  type ListParams,
} from "@/schemas/catalog.schema";
import { SITE } from "@/config/site";

import { TAGS } from "../cache-tags";
import { apiGet } from "../server-client";

export const getCategories = () =>
  apiGet({
    path: "/categories",
    schema: categoryListSchema,
    tags: [TAGS.categories],
    revalidate: 300,
  }).then((result) => result.data.items);

export const getCategory = (slug: string) =>
  apiGet({
    path: `/categories/${encodeURIComponent(slug)}`,
    schema: categoryDetailSchema,
    tags: [TAGS.categories],
    revalidate: 300,
  }).then((result) => result.data);

export const getBrands = () =>
  apiGet({ path: "/brands", schema: brandListSchema, tags: [TAGS.brands], revalidate: 300 }).then(
    (result) => result.data.items,
  );

export const getBrand = (slug: string) =>
  apiGet({
    path: `/brands/${encodeURIComponent(slug)}`,
    schema: brandSchema,
    tags: [TAGS.brands],
    revalidate: 300,
  }).then((result) => result.data);

export const getBrandModels = (brandId: string) =>
  apiGet({
    path: `/brands/${encodeURIComponent(brandId)}/models`,
    schema: vehicleModelListSchema,
    tags: [TAGS.brands],
    revalidate: 300,
  }).then((result) => result.data.items);

/** Maps validated URL state to the backend's query; vehicle and year only travel together. */
export function toProductQuery(params: ListParams, pageSize: number = SITE.pageSize) {
  const hasVehicle = params.vehicleModelId !== undefined && params.year !== undefined;
  let { minPrice, maxPrice } = params;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
    [minPrice, maxPrice] = [maxPrice, minPrice];
  return {
    category: params.category,
    brand: params.brand,
    minPrice,
    maxPrice,
    inStock: params.inStock ? true : undefined,
    discounted: params.discounted ? true : undefined,
    label: params.label,
    vehicleModelId: hasVehicle ? params.vehicleModelId : undefined,
    year: hasVehicle ? params.year : undefined,
    sort: params.sort && params.sort !== "relevance" ? params.sort : undefined,
    cursor: params.cursor,
    pageSize,
  };
}

export const listProducts = (params: ListParams, pageSize?: number) =>
  apiGet({
    path: "/products",
    schema: productCursorPageSchema,
    query: toProductQuery(params, pageSize),
    tags: [TAGS.products],
    revalidate: 60,
  }).then((result) => result.data);

export const getProduct = (slug: string) =>
  apiGet({
    path: `/products/${encodeURIComponent(slug)}`,
    schema: productDetailSchema,
    tags: [TAGS.products, TAGS.product(slug)],
    revalidate: 60,
  }).then((result) => result.data);

export const getRelatedProducts = (slug: string) =>
  apiGet({
    path: `/products/${encodeURIComponent(slug)}/related`,
    schema: productRelatedSchema,
    tags: [TAGS.products, TAGS.product(slug)],
    revalidate: 120,
  }).then((result) => result.data.items);
