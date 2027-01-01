import Link from "next/link";
import { useTranslations } from "next-intl";

import { formatToman } from "@/lib/format/number";
import type { ListParams } from "@/schemas/catalog.schema";
import type { Brand, Category } from "@/types";

import { listHref } from "../list-url";

const CLOSE = "×";

type Chip = { key: string; name: string; href: string };

export function ActiveFilters({
  basePath,
  params,
  categories,
  brands,
  hideCategory,
  vehicleLabel,
}: {
  basePath: string;
  params: ListParams;
  categories: Category[];
  brands: Brand[];
  hideCategory?: boolean;
  vehicleLabel: string | null;
}) {
  const t = useTranslations("catalog.filters");
  const chips: Chip[] = [];
  const category = categories.find((c) => c.slug === params.category);
  if (!hideCategory && category)
    chips.push({
      key: "category",
      name: category.name,
      href: listHref(basePath, params, { category: undefined }),
    });
  const brand = brands.find((b) => b.slug === params.brand);
  if (brand)
    chips.push({
      key: "brand",
      name: brand.name,
      href: listHref(basePath, params, { brand: undefined }),
    });
  if (params.minPrice !== undefined)
    chips.push({
      key: "min",
      name: t("priceFrom", { value: formatToman(params.minPrice) }),
      href: listHref(basePath, params, { minPrice: undefined }),
    });
  if (params.maxPrice !== undefined)
    chips.push({
      key: "max",
      name: t("priceTo", { value: formatToman(params.maxPrice) }),
      href: listHref(basePath, params, { maxPrice: undefined }),
    });
  if (params.inStock)
    chips.push({
      key: "stock",
      name: t("inStock"),
      href: listHref(basePath, params, { inStock: undefined }),
    });
  if (params.discounted)
    chips.push({
      key: "disc",
      name: t("discounted"),
      href: listHref(basePath, params, { discounted: undefined }),
    });
  if (vehicleLabel)
    chips.push({
      key: "vehicle",
      name: vehicleLabel,
      href: listHref(basePath, params, { vehicleModelId: undefined, year: undefined }),
    });
  if (chips.length === 0) return null;

  return (
    <ul aria-label={t("active")} className="flex flex-wrap gap-2" style={{ listStyleType: "none" }}>
      {chips.map((chip) => (
        <li key={chip.key}>
          <Link
            href={chip.href}
            aria-label={t("remove", { name: chip.name })}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-rule bg-surface px-3 font-semibold hover:bg-tint"
          >
            {chip.name}
            <span aria-hidden="true">{CLOSE}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
