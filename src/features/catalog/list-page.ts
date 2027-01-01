import "server-only";

import { redirect } from "next/navigation";

import { first, type RawSearchParams } from "@/lib/url/search-params";
import { isInvalidCursor } from "@/lib/errors/not-found";
import type { ListParams } from "@/schemas/catalog.schema";

import { listHref } from "./list-url";

/** A stale or tampered cursor sends the visitor to the first page of the same list instead of an error. */
export async function withCursorFallback<T>(
  basePath: string,
  params: ListParams,
  load: () => Promise<T>,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (isInvalidCursor(error)) redirect(listHref(basePath, params, {}));
    throw error;
  }
}

/**
 * A GET form sends empty fields (?category=&minPrice=). Redirect to the clean URL so shared links and
 * canonical state stay tidy. Call before loading data.
 */
export function redirectIfDirty(basePath: string, raw: RawSearchParams, params: ListParams): void {
  const dirty = Object.keys(raw).some((key) => first(raw, key) === "");
  if (dirty) redirect(listHref(basePath, params, { cursor: params.cursor }));
}
