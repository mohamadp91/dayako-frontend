import "server-only";

import { productCursorPageSchema, suggestSchema, type ListParams } from "@/schemas/catalog.schema";

import { TAGS } from "../cache-tags";
import { apiGet } from "../server-client";
import { toProductQuery } from "./catalog";

export const searchProducts = (params: ListParams & { q: string }) =>
  apiGet({
    path: "/search",
    schema: productCursorPageSchema,
    query: { ...toProductQuery(params), q: params.q, sort: params.sort ?? "relevance" },
    tags: [TAGS.products],
    revalidate: 60,
  }).then((result) => result.data);

export const suggestSearch = (q: string) =>
  apiGet({ path: "/search/suggest", schema: suggestSchema, query: { q }, revalidate: 60 }).then(
    (r) => r.data,
  );
