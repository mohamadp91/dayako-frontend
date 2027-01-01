import { useTranslations } from "next-intl";

import { CursorPager } from "@/components/ui/cursor-pager";
import type { CursorPage } from "@/lib/api/pagination";
import type { ListParams } from "@/schemas/catalog.schema";
import type { Brand, Category, ProductCard } from "@/types";

import { listHref } from "../list-url";
import { ActiveFilters } from "./active-filters";
import { FilterPanel } from "./filter-panel";
import { EmptyProducts, ProductGrid } from "./product-grid";
import { SortTabs } from "./sort-tabs";

const MOBILE_PANEL = "m";
const DESKTOP_PANEL = "d";

type Sort = "relevance" | "newest" | "popular" | "price_asc" | "price_desc";

type Props = {
  basePath: string;
  params: ListParams;
  page: CursorPage<ProductCard>;
  categories: Category[];
  brands: Brand[];
  hideCategory?: boolean;
  vehicleLabel: string | null;
  vehicleChangeHref: string;
  sortOptions: readonly Sort[];
  currentSort: Sort;
};

/** Filters, sort, grid and cursor pager. All state lives in the URL, so it is server-rendered and shareable. */
export function ProductListing({
  basePath,
  params,
  page,
  categories,
  brands,
  hideCategory,
  vehicleLabel,
  vehicleChangeHref,
  sortOptions,
  currentSort,
}: Props) {
  const t = useTranslations("catalog.filters");
  const panel = (idPrefix: string) => (
    <FilterPanel
      idPrefix={idPrefix}
      basePath={basePath}
      params={params}
      categories={categories}
      brands={brands}
      {...(hideCategory ? { hideCategory } : {})}
      vehicleLabel={vehicleLabel}
      vehicleChangeHref={vehicleChangeHref}
    />
  );
  const filtered = Object.entries(params).some(
    ([key, value]) => value !== undefined && key !== "cursor" && key !== "sort" && key !== "q",
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <aside>
        <details className="lg:hidden">
          <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-rule bg-surface px-4 font-bold">
            {t("title")}
          </summary>
          <div className="mt-3">{panel(MOBILE_PANEL)}</div>
        </details>
        <div className="hidden lg:block">{panel(DESKTOP_PANEL)}</div>
      </aside>
      <div className="space-y-4">
        <SortTabs basePath={basePath} params={params} options={sortOptions} current={currentSort} />
        <ActiveFilters
          basePath={basePath}
          params={params}
          categories={categories}
          brands={brands}
          {...(hideCategory ? { hideCategory } : {})}
          vehicleLabel={vehicleLabel}
        />
        {page.items.length === 0 ? (
          <EmptyProducts
            clearHref={filtered ? listHref(basePath, {} as ListParams, { q: params.q }) : null}
          />
        ) : (
          <>
            <ProductGrid items={page.items} fitsVehicle={Boolean(vehicleLabel)} />
            <CursorPager
              nextHref={
                page.nextCursor ? listHref(basePath, params, { cursor: page.nextCursor }) : null
              }
              firstHref={params.cursor ? listHref(basePath, params, {}) : null}
            />
          </>
        )}
      </div>
    </div>
  );
}
