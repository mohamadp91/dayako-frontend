import { getTranslations } from "next-intl/server";

import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { Container } from "@/components/layout/container";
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
import { listProducts } from "@/lib/api/endpoints/catalog";
import { buildMetadata } from "@/lib/seo/metadata";
import type { RawSearchParams } from "@/lib/url/search-params";

type Props = { searchParams: Promise<RawSearchParams> };
const SORTS = ["newest", "price_asc", "price_desc", "popular"] as const;

export async function generateMetadata({ searchParams }: Props) {
  const params = parseListParams(await searchParams);
  const t = await getTranslations("catalog.list");
  return buildMetadata({ title: t("title"), path: ROUTES.products, noindex: hasListState(params) });
}

export default async function ProductsPage({ searchParams }: Props) {
  const raw = await searchParams;
  const params = parseListParams(raw);
  redirectIfDirty(ROUTES.products, raw, params);
  const [t, tb] = await Promise.all([
    getTranslations("catalog.list"),
    getTranslations("catalog.breadcrumbs"),
  ]);
  const [page, categories, brands, vehicleLabel] = await Promise.all([
    withCursorFallback(ROUTES.products, params, () => listProducts(params, SITE.pageSize)),
    getNavCategories(),
    getActiveBrands(),
    getVehicleLabel(params),
  ]);

  return (
    <Container className="pb-8">
      <Breadcrumbs items={[{ label: tb("home"), href: ROUTES.home }, { label: tb("products") }]} />
      <h1 className="mb-6 text-3xl font-black">{t("title")}</h1>
      <ProductListing
        basePath={ROUTES.products}
        params={params}
        page={page}
        categories={categories}
        brands={brands}
        vehicleLabel={vehicleLabel}
        vehicleChangeHref={ROUTES.brands}
        sortOptions={SORTS}
        currentSort={params.sort && params.sort !== "relevance" ? params.sort : "newest"}
      />
    </Container>
  );
}
