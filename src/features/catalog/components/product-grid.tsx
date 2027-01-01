import { useTranslations } from "next-intl";

import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import type { ProductCard as ProductCardData } from "@/types";

import { ProductCard } from "./product-card";

export function ProductGrid({
  items,
  fitsVehicle = false,
}: {
  items: ProductCardData[];
  fitsVehicle?: boolean;
}) {
  return (
    <ul
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4"
      style={{ listStyleType: "none" }}
    >
      {items.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} fitsVehicle={fitsVehicle} priority={index < 4} />
        </li>
      ))}
    </ul>
  );
}

export function EmptyProducts({ clearHref }: { clearHref: string | null }) {
  const t = useTranslations("catalog.list.empty");
  return (
    <div className="rounded-lg border border-rule bg-surface p-10 text-center">
      <h2 className="text-2xl font-black">{t("title")}</h2>
      <p className="mx-auto mt-2 max-w-md text-slate">{t("body")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {clearHref ? (
          <ButtonLink href={clearHref} variant="secondary">
            {t("clear")}
          </ButtonLink>
        ) : null}
        <ButtonLink href={ROUTES.requestPart}>{t("request")}</ButtonLink>
      </div>
    </div>
  );
}
