"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import styles from "@styles/components/field.module.css";

export type VehiclePickerBrand = {
  id: string;
  name: string;
  models: { id: string; name: string; yearFrom: number; yearTo: number | null }[];
};

type Props = {
  brands: VehiclePickerBrand[];
  /** Current Jalali year: the upper bound for models still in production. */
  currentYear: number;
  action: string;
  initialBrandId?: string;
  initialModelId?: string;
  initialYear?: number;
  /** Prefix for ids when two pickers are on one page. */
  idPrefix?: string;
};

const digits = new Intl.NumberFormat("fa-IR", { useGrouping: false });

/** Brand -> model -> year. Submits a GET form to `action` with vehicleModelId and year. */
export function VehiclePicker({
  brands,
  currentYear,
  action,
  initialBrandId,
  initialModelId,
  initialYear,
  idPrefix = "vp",
}: Props) {
  const t = useTranslations("vehicle");
  const [brandId, setBrandId] = useState(initialBrandId ?? "");
  const [modelId, setModelId] = useState(initialModelId ?? "");
  const [year, setYear] = useState(initialYear ? String(initialYear) : "");

  const brand = brands.find((b) => b.id === brandId);
  const model = brand?.models.find((m) => m.id === modelId);
  const years = (() => {
    if (!model) return [];
    const last = Math.min(model.yearTo ?? currentYear, currentYear);
    return Array.from({ length: Math.max(0, last - model.yearFrom + 1) }, (_, i) => last - i);
  })();

  return (
    <form action={action} method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className={styles.field}>
        <label htmlFor={`${idPrefix}-brand`} className={styles.label}>
          {t("brand")}
        </label>
        <select
          id={`${idPrefix}-brand`}
          value={brandId}
          onChange={(e) => {
            setBrandId(e.target.value);
            setModelId("");
            setYear("");
          }}
          className={styles.control}
        >
          <option value="">{t("chooseBrand")}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${idPrefix}-model`} className={styles.label}>
          {t("model")}
        </label>
        <select
          id={`${idPrefix}-model`}
          name="vehicleModelId"
          value={modelId}
          disabled={!brand}
          onChange={(e) => {
            setModelId(e.target.value);
            setYear("");
          }}
          className={styles.control}
        >
          <option value="">{t("chooseModel")}</option>
          {brand?.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${idPrefix}-year`} className={styles.label}>
          {t("year")}
        </label>
        <select
          id={`${idPrefix}-year`}
          name="year"
          value={year}
          disabled={!model}
          onChange={(e) => setYear(e.target.value)}
          className={styles.control}
        >
          <option value="">{t("chooseYear")}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {digits.format(y)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={!modelId || !year} className="w-full">
          {t("submit")}
        </Button>
      </div>
    </form>
  );
}
