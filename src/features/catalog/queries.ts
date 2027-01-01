import "server-only";

import { cache } from "react";

import { getBrandModels, getBrands, getCategories } from "@/lib/api/endpoints/catalog";
import type { Brand, Category, VehicleModel } from "@/types";

export type VehicleBrandOption = {
  id: string;
  slug: string;
  name: string;
  models: Pick<VehicleModel, "id" | "name" | "yearFrom" | "yearTo">[];
};

/** Top-level, active categories in display order. */
export const getNavCategories = cache(async (): Promise<Category[]> => {
  const categories = await getCategories();
  return categories
    .filter((c) => c.isActive && c.parentId === null)
    .sort((a, b) => a.position - b.position);
});

export const getActiveBrands = cache(async (): Promise<Brand[]> => {
  const brands = await getBrands();
  return brands.filter((b) => b.isActive).sort((a, b) => a.position - b.position);
});

/**
 * Brands that have vehicle models, with their models, for the vehicle picker.
 * Fetched on the server (cached) and passed to the client island, so the browser never calls the API.
 */
export const getVehicleCatalog = cache(async (): Promise<VehicleBrandOption[]> => {
  const brands = await getActiveBrands();
  const withModels = await Promise.all(
    brands.map(async (brand) => {
      const models = (await getBrandModels(brand.id)).filter((m) => m.isActive);
      return { id: brand.id, slug: brand.slug, name: brand.name, models };
    }),
  );
  return withModels.filter((brand) => brand.models.length > 0);
});
