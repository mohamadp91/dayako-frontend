import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/site";
import {
  getActiveBrands,
  getNavCategories,
  getVehicleLabel,
  hasListState,
  ProductListing,
  parseListParams,
  withCursorFallback,
  redirectIfDirty,
} from "@/features/catalog";
import { getCategory, listProducts } from "@/lib/api/endpoints/catalog";
import { orNull } from "@/lib/errors/not-found";
import { buildMetadata } from "@/lib/seo/metadata";
import type { RawSearchParams } from "@/lib/url/search-params";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<RawSearchParams> };
const SORTS = ["newest", "price_asc", "price_desc", "popular"] as const;

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await orNull(getCategory(slug));
  if (!category) return {};
  return buildMetadata({
    title: category.name,
    path: ROUTES.category(slug),
    noindex: hasListState(parseListParams(await searchParams)),
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await orNull(getCategory(slug));
  if (!category) notFound();

  const raw = await searchParams;
  const parsed = parseListParams(raw);
  const basePath = ROUTES.category(slug);
  redirectIfDirty(basePath, raw, { ...parsed, category: undefined });
  const query = { ...parsed, category: slug };
  const [t, tb] = await Promise.all([
    getTranslations("catalog.list"),
    getTranslations("catalog.breadcrumbs"),
  ]);
  const [page, categories, brands, vehicleLabel] = await Promise.all([
    withCursorFallback(basePath, query, () => listProducts(query, SITE.pageSize)),
    getNavCategories(),
    getActiveBrands(),
    getVehicleLabel(query),
  ]);

  return (
    <Container className="pb-8">
      <Breadcrumbs
        items={[
          { label: tb("home"), href: ROUTES.home },
          { label: tb("categories"), href: ROUTES.categories },
          { label: category.name },
        ]}
      />
      <h1 className="mb-4 text-3xl font-black">{category.name}</h1>
      {category.children.length > 0 ? (
        <nav aria-label={t("subcategories")} className="mb-6 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={ROUTES.category(child.slug)}
              className="inline-flex min-h-11 items-center rounded-md border border-rule bg-surface px-4 font-semibold hover:bg-tint"
            >
              {child.name}
            </Link>
          ))}
        </nav>
      ) : null}
      <ProductListing
        basePath={basePath}
        params={query}
        page={page}
        categories={categories}
        brands={brands}
        hideCategory
        vehicleLabel={vehicleLabel}
        vehicleChangeHref={ROUTES.brands}
        sortOptions={SORTS}
        currentSort={query.sort && query.sort !== "relevance" ? query.sort : "newest"}
      />
    </Container>
  );
}
