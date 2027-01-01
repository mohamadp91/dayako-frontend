import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { ROUTES } from "@/config/routes";
import type { ProductCard as ProductCardData } from "@/types";
import styles from "@styles/components/card.module.css";

// i18n-used-prefix: catalog.card.labels.
const LABEL_ORDER = ["best_seller", "popular", "newest"] as const;

export function ProductCard({
  product,
  fitsVehicle = false,
  priority = false,
}: {
  product: ProductCardData;
  fitsVehicle?: boolean;
  priority?: boolean;
}) {
  const t = useTranslations("catalog.card");
  const label = LABEL_ORDER.find((candidate) => product.labels.includes(candidate));

  return (
    <article className={`${styles.card} flex h-full flex-col`}>
      <Link href={ROUTES.product(product.slug)} className="block rounded-t-lg">
        <div className={`${styles.media} relative overflow-hidden`}>
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover"
              priority={priority}
            />
          ) : (
            <span className="text-sm text-slate">{t("noImage")}</span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-2">
          {label ? <Badge>{t(`labels.${label}`)}</Badge> : null}
          {product.discountPercent ? (
            <Badge tone="error">{t("discount", { percent: product.discountPercent })}</Badge>
          ) : null}
          {fitsVehicle ? <Badge tone="ok">{t("fits")}</Badge> : null}
        </div>
        <h3 className="text-lg font-bold">
          <Link href={ROUTES.product(product.slug)} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto pt-2">
          <Price amount={product.price} className="text-lg font-black" />
          {product.compareAtPrice ? (
            <p className="text-sm text-slate line-through">
              <Price amount={product.compareAtPrice} />
            </p>
          ) : null}
          <p
            className={`mt-1 text-sm font-semibold ${product.inStock ? "text-ok" : "text-danger"}`}
          >
            {product.inStock ? t("inStock") : t("outOfStock")}
          </p>
        </div>
      </div>
    </article>
  );
}
