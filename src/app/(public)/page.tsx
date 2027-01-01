import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/seo/json-ld";
import { getEnv } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/site";
import {
  getNavCategories,
  getVehicleCatalog,
  ProductGrid,
  VehiclePicker,
} from "@/features/catalog";
import {
  BrandStrip,
  CategoryGrid,
  Hero,
  ProductSection,
  RequestBanner,
  TrustPoints,
  VehicleBand,
} from "@/features/landing";
import { listProducts } from "@/lib/api/endpoints/catalog";
import { safely } from "@/lib/errors/safely";
import { currentJalaliYearNumber } from "@/lib/format/date";
import { buildMetadata } from "@/lib/seo/metadata";
import { listParamsSchema } from "@/schemas/catalog.schema";

export async function generateMetadata() {
  return buildMetadata({ path: ROUTES.home });
}

const FEATURED = 4;
const empty = { items: [], nextCursor: null };

export default async function HomePage() {
  const [t, tv, tc, tb, ts] = await Promise.all([
    getTranslations("home"),
    getTranslations("vehicle"),
    getTranslations("common"),
    getTranslations("home.bestSellers"),
    getTranslations("home.newest"),
  ]);
  const [categories, catalog, best, newest] = await Promise.all([
    safely("home.categories.failed", getNavCategories(), []),
    safely("home.vehicles.failed", getVehicleCatalog(), []),
    safely(
      "home.best.failed",
      listProducts(listParamsSchema.parse({ label: "best_seller" }), FEATURED),
      empty,
    ),
    safely(
      "home.newest.failed",
      listProducts(listParamsSchema.parse({ sort: "newest" }), FEATURED),
      empty,
    ),
  ]);
  const site = getEnv().SITE_URL;

  return (
    <>
      <Hero />
      {catalog.length > 0 ? (
        <VehicleBand title={tv("title")} hint={tv("hint")}>
          <VehiclePicker
            brands={catalog}
            currentYear={currentJalaliYearNumber()}
            action={ROUTES.products}
            idPrefix="home"
          />
        </VehicleBand>
      ) : null}
      <TrustPoints />
      <CategoryGrid categories={categories} />
      {best.items.length > 0 ? (
        <ProductSection
          id="best"
          title={tb("title")}
          href={`${ROUTES.products}?label=best_seller`}
          linkLabel={tb("all")}
        >
          <ProductGrid items={best.items} />
        </ProductSection>
      ) : null}
      {newest.items.length > 0 ? (
        <ProductSection
          id="newest"
          title={ts("title")}
          href={`${ROUTES.products}?sort=newest`}
          linkLabel={ts("all")}
        >
          <ProductGrid items={newest.items} />
        </ProductSection>
      ) : null}
      <BrandStrip brands={catalog.map(({ id, slug, name }) => ({ id, slug, name }))} />
      <RequestBanner />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: tc("siteName"),
              url: site,
              inLanguage: SITE.inLanguage,
              potentialAction: {
                "@type": "SearchAction",
                target: `${site}${ROUTES.search}?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
            { "@type": "Organization", name: t("schema.organizationName"), url: site },
          ],
        }}
      />
    </>
  );
}
