import "server-only";

import { getTranslations } from "next-intl/server";

import { formatYear } from "@/lib/format/number";
import type { ListParams } from "@/schemas/catalog.schema";

import { getVehicleCatalog } from "./queries";

/** "پژو ۲۰۶ · ۱۳۹۰" for the vehicle in the URL, or null when none is selected or the model is unknown. */
export async function getVehicleLabel(params: ListParams): Promise<string | null> {
  if (!params.vehicleModelId || !params.year) return null;
  const catalog = await getVehicleCatalog();
  const model = catalog
    .flatMap((brand) => brand.models)
    .find((m) => m.id === params.vehicleModelId);
  if (!model) return null;
  const t = await getTranslations("catalog.list");
  return t("fitsVehicle", { model: model.name, year: formatYear(params.year) });
}
