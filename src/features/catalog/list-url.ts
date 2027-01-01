import { toQueryString } from "@/lib/url/search-params";
import type { ListParams } from "@/schemas/catalog.schema";

type Overrides = Partial<Record<keyof ListParams, string | number | boolean | undefined | null>>;

/** Href for a list page with the current filters, overridden by `overrides`. A new filter always resets the cursor. */
export function listHref(basePath: string, params: ListParams, overrides: Overrides = {}): string {
  const merged = {
    q: params.q,
    category: params.category,
    brand: params.brand,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    inStock: params.inStock,
    discounted: params.discounted,
    vehicleModelId: params.vehicleModelId,
    year: params.year,
    label: params.label,
    sort: params.sort,
    cursor: undefined,
    ...overrides,
  };
  return `${basePath}${toQueryString(merged)}`;
}

/** Cursor and filter pages are crawlable by users but not indexed; the canonical is always the base list. */
export const hasListState = (params: ListParams): boolean =>
  Object.values(params).some((value) => value !== undefined);
