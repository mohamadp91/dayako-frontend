import type { MetadataRoute } from "next";

import { getEnv } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { getBrands, getCategories, listProducts } from "@/lib/api/endpoints/catalog";
import { safely } from "@/lib/errors/safely";
import { listParamsSchema } from "@/schemas/catalog.schema";

const PAGE_SIZE = 100;
const MAX_PRODUCT_PAGES = 50; // 5,000 URLs per file (sitemap protocol limit is 50,000)

async function allProductSlugs(): Promise<{ slug: string }[]> {
  const slugs: { slug: string }[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PRODUCT_PAGES; page += 1) {
    const result = await listProducts(listParamsSchema.parse(cursor ? { cursor } : {}), PAGE_SIZE);
    slugs.push(...result.items.map(({ slug }) => ({ slug })));
    if (!result.nextCursor) break; // cursor pagination: follow nextCursor until it ends
    cursor = result.nextCursor;
  }
  return slugs;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getEnv().SITE_URL;
  const abs = (path: string) => new URL(path, site).toString();
  const [categories, brands, products] = await Promise.all([
    safely("sitemap.categories.failed", getCategories(), []),
    safely("sitemap.brands.failed", getBrands(), []),
    safely("sitemap.products.failed", allProductSlugs(), []),
  ]);

  return [
    { url: abs(ROUTES.home), changeFrequency: "daily", priority: 1 },
    { url: abs(ROUTES.categories), changeFrequency: "weekly", priority: 0.8 },
    { url: abs(ROUTES.brands), changeFrequency: "weekly", priority: 0.6 },
    { url: abs(ROUTES.products), changeFrequency: "daily", priority: 0.8 },
    ...categories
      .filter((c) => c.isActive)
      .map((c) => ({
        url: abs(ROUTES.category(c.slug)),
        changeFrequency: "daily" as const,
        priority: 0.7,
      })),
    ...brands
      .filter((b) => b.isActive)
      .map((b) => ({
        url: abs(ROUTES.brand(b.slug)),
        changeFrequency: "weekly" as const,
        priority: 0.5,
      })),
    ...products.map((p) => ({
      url: abs(ROUTES.product(p.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
