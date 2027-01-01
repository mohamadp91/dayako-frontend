import Image from "next/image";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { formatYear } from "@/lib/format/number";
import type { ProductDetail as ProductDetailData } from "@/types";
import cardStyles from "@styles/components/card.module.css";

export function ProductGallery({
  images,
  name,
}: {
  images: ProductDetailData["images"];
  name: string;
}) {
  const t = useTranslations("product");
  const [main, ...rest] = images;
  return (
    <div aria-label={t("galleryLabel")} className="space-y-3">
      <div className={`${cardStyles.card} relative aspect-square overflow-hidden`}>
        {main ? (
          <Image
            src={main.url}
            alt={t("imageAlt", { name })}
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-contain"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-tint text-slate">
            {t("noImage")}
          </div>
        )}
      </div>
      {rest.length > 0 ? (
        <ul className="grid grid-cols-4 gap-2" style={{ listStyleType: "none" }}>
          {rest.slice(0, 4).map((image) => (
            <li
              key={image.id}
              className={`${cardStyles.card} relative aspect-square overflow-hidden`}
            >
              <Image
                src={image.url}
                alt={t("imageAlt", { name })}
                fill
                sizes="10vw"
                className="object-contain"
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function PriceBlock({ product }: { product: ProductDetailData }) {
  const tp = useTranslations("product");
  const tc = useTranslations("catalog.card");
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Price amount={product.price} className="text-3xl font-black" />
        {product.discountPercent ? (
          <Badge tone="error">{tc("discount", { percent: product.discountPercent })}</Badge>
        ) : null}
      </div>
      {product.compareAtPrice ? (
        <p className="text-slate line-through" aria-label={tp("compare")}>
          <Price amount={product.compareAtPrice} />
        </p>
      ) : null}
      <p className={`font-bold ${product.inStock ? "text-ok" : "text-danger"}`}>
        {product.inStock ? tp("inStock") : tp("outOfStock")}
      </p>
    </div>
  );
}

export function SpecsTable({ product }: { product: ProductDetailData }) {
  const ts = useTranslations("product");
  const rows: { name: string; value: string; code?: boolean }[] = [
    { name: ts("sku"), value: product.sku, code: true },
    ...(product.partNumber
      ? [{ name: ts("partNumber"), value: product.partNumber, code: true }]
      : []),
    ...(product.brand ? [{ name: ts("brand"), value: product.brand.name }] : []),
    { name: ts("category"), value: product.category.name },
    ...product.specs,
  ];
  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title" className="mb-3 text-2xl font-black">
        {ts("specs")}
      </h2>
      <dl className="divide-y divide-rule rounded-lg border border-rule bg-surface">
        {rows.map((row) => (
          <div key={row.name} className="grid grid-cols-[10rem_1fr] gap-4 px-4 py-3">
            <dt className="text-slate">{row.name}</dt>
            <dd className="font-semibold">
              {row.code ? (
                <bdi dir="ltr" className="font-code font-normal">
                  {row.value}
                </bdi>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function FitmentList({ product }: { product: ProductDetailData }) {
  const tf = useTranslations("product.fitments");
  return (
    <section aria-labelledby="fit-title">
      <h2 id="fit-title" className="mb-3 text-2xl font-black">
        {tf("title")}
      </h2>
      {product.isUniversal ? (
        <p>{tf("universal")}</p>
      ) : product.fitments.length === 0 ? (
        <p className="text-slate">{tf("none")}</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2" style={{ listStyleType: "none" }}>
          {product.fitments.map((fit) => (
            <li
              key={`${fit.vehicleModelId}-${fit.yearFrom}`}
              className="rounded-lg border border-rule bg-surface px-4 py-3"
            >
              <span className="font-bold">
                {fit.brandName} {fit.modelName}
              </span>
              <span className="block text-sm text-slate">
                {tf("years", { from: formatYear(fit.yearFrom), to: formatYear(fit.yearTo) })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
