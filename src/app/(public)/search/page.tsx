import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ROUTES } from "@/config/routes";
import {
  getActiveBrands,
  getNavCategories,
  getVehicleLabel,
  parseListParams,
  ProductListing,
  withCursorFallback,
  redirectIfDirty,
} from "@/features/catalog";
import { SearchBox } from "@/features/search";
import { searchProducts } from "@/lib/api/endpoints/search";
import { buildMetadata } from "@/lib/seo/metadata";
import type { RawSearchParams } from "@/lib/url/search-params";

type Props = { searchParams: Promise<RawSearchParams> };
const SORTS = ["relevance", "newest", "popular", "price_asc", "price_desc"] as const;

export async function generateMetadata({ searchParams }: Props) {
  const { q } = parseListParams(await searchParams);
  const t = await getTranslations("search");
  return buildMetadata({
    title: q ? t("title", { q }) : t("idleTitle"),
    path: ROUTES.search,
    noindex: true,
  });
}

export default async function SearchPage({ searchParams }: Props) {
  const raw = await searchParams;
  const params = parseListParams(raw);
  if (params.q) redirectIfDirty(ROUTES.search, raw, params);
  const [t, tb] = await Promise.all([
    getTranslations("search"),
    getTranslations("catalog.breadcrumbs"),
  ]);
  const crumbs = [{ label: tb("home"), href: ROUTES.home }, { label: tb("search") }];

  if (!params.q) {
    const categories = await getNavCategories();
    return (
      <Container className="max-w-3xl space-y-6 pb-8">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-3xl font-black">{t("idleTitle")}</h1>
        <p className="text-slate">{t("idleBody")}</p>
        <SearchBox variant="page" />
        <section aria-labelledby="pop">
          <h2 id="pop" className="mb-3 font-bold">
            {t("popularCategories")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={ROUTES.category(c.slug)}
                className="inline-flex min-h-11 items-center rounded-md border border-rule bg-surface px-4 font-semibold hover:bg-tint"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      </Container>
    );
  }

  const query = { ...params, q: params.q };
  const [page, categories, brands, vehicleLabel] = await Promise.all([
    withCursorFallback(ROUTES.search, params, () => searchProducts(query)),
    getNavCategories(),
    getActiveBrands(),
    getVehicleLabel(params),
  ]);

  return (
    <Container className="space-y-6 pb-8">
      <Breadcrumbs items={crumbs} />
      <h1 className="text-3xl font-black">{t("title", { q: params.q })}</h1>
      <ProductListing
        basePath={ROUTES.search}
        params={params}
        page={page}
        categories={categories}
        brands={brands}
        vehicleLabel={vehicleLabel}
        vehicleChangeHref={ROUTES.brands}
        sortOptions={SORTS}
        currentSort={params.sort ?? "relevance"}
      />
      <p className="text-slate">
        {t("notFound")}{" "}
        <Link
          href={ROUTES.requestPart}
          className="font-semibold text-navy underline underline-offset-4"
        >
          {t("request")}
        </Link>
      </p>
    </Container>
  );
}
