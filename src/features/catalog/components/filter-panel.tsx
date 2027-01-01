import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { formatYear } from "@/lib/format/number";
import type { ListParams } from "@/schemas/catalog.schema";
import type { Brand, Category } from "@/types";
import fieldStyles from "@styles/components/field.module.css";

import { listHref } from "../list-url";

type Props = {
  basePath: string;
  params: ListParams;
  categories: Category[];
  brands: Brand[];
  /** Hide the category select when the category is part of the path. */
  hideCategory?: boolean;
  vehicleLabel: string | null;
  vehicleChangeHref: string;
  /** Keeps element ids unique when the panel is rendered twice (mobile and desktop). */
  idPrefix: string;
};

/** A plain GET form: filters work without JavaScript and every state is a shareable URL. */
export function FilterPanel({
  basePath,
  params,
  categories,
  brands,
  hideCategory,
  vehicleLabel,
  vehicleChangeHref,
  idPrefix,
}: Props) {
  const t = useTranslations("catalog.filters");
  const hidden: Record<string, string | number | undefined> = {
    q: params.q,
    sort: params.sort,
    label: params.label,
    vehicleModelId: params.vehicleModelId,
    year: params.year,
  };

  return (
    <form
      action={basePath}
      method="get"
      className="space-y-5 rounded-lg border border-rule bg-surface p-4"
    >
      <h2 className="text-lg font-black">{t("title")}</h2>
      {Object.entries(hidden).map(([name, value]) =>
        value === undefined ? null : <input key={name} type="hidden" name={name} value={value} />,
      )}

      <div>
        <p className="mb-1 font-semibold">{t("vehicle")}</p>
        {vehicleLabel ? <p className="text-sm text-slate">{vehicleLabel}</p> : null}
        <Link
          href={vehicleChangeHref}
          className="inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4"
        >
          {vehicleLabel ? t("changeVehicle") : t("chooseVehicle")}
        </Link>
      </div>

      {hideCategory ? null : (
        <div className={fieldStyles.field}>
          <label htmlFor={`${idPrefix}-category`} className={fieldStyles.label}>
            {t("category")}
          </label>
          <select
            id={`${idPrefix}-category`}
            name="category"
            defaultValue={params.category ?? ""}
            className={fieldStyles.control}
          >
            <option value="">{t("allCategories")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={fieldStyles.field}>
        <label htmlFor={`${idPrefix}-brand`} className={fieldStyles.label}>
          {t("brand")}
        </label>
        <select
          id={`${idPrefix}-brand`}
          name="brand"
          defaultValue={params.brand ?? ""}
          className={fieldStyles.control}
        >
          <option value="">{t("allBrands")}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className={fieldStyles.label}>{t("price")}</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <input
            name="minPrice"
            type="text"
            inputMode="numeric"
            dir="ltr"
            aria-label={t("from")}
            placeholder={t("from")}
            defaultValue={params.minPrice !== undefined ? formatYear(params.minPrice) : ""}
            className={`${fieldStyles.control} ltr-field`}
          />
          <input
            name="maxPrice"
            type="text"
            inputMode="numeric"
            dir="ltr"
            aria-label={t("to")}
            placeholder={t("to")}
            defaultValue={params.maxPrice !== undefined ? formatYear(params.maxPrice) : ""}
            className={`${fieldStyles.control} ltr-field`}
          />
        </div>
      </fieldset>

      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="inStock"
          value="1"
          defaultChecked={params.inStock === true}
          className="size-5 accent-navy"
        />
        {t("inStock")}
      </label>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="discounted"
          value="1"
          defaultChecked={params.discounted === true}
          className="size-5 accent-navy"
        />
        {t("discounted")}
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">{t("apply")}</Button>
        <Link
          href={listHref(basePath, {} as ListParams, { q: params.q, sort: params.sort })}
          className="inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4"
        >
          {t("clear")}
        </Link>
      </div>
    </form>
  );
}
