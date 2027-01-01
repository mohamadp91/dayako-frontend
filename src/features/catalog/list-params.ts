import { listParamsSchema, type ListParams } from "@/schemas/catalog.schema";
import { first, type RawSearchParams } from "@/lib/url/search-params";

const KEYS = [
  "q",
  "category",
  "brand",
  "minPrice",
  "maxPrice",
  "inStock",
  "discounted",
  "vehicleModelId",
  "year",
  "label",
  "sort",
  "cursor",
] as const;

/** URL state -> validated params. Invalid values are dropped, never an error page. */
export function parseListParams(raw: RawSearchParams): ListParams {
  const picked = Object.fromEntries(KEYS.map((key) => [key, first(raw, key)]));
  return listParamsSchema.parse(picked);
}
