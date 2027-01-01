import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getEnv } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/site";
import {
  FitmentList,
  PriceBlock,
  ProductGallery,
  ProductGrid,
  SpecsTable,
} from "@/features/catalog";
import { getProduct, getRelatedProducts } from "@/lib/api/endpoints/catalog";
import { errorContext, logger } from "@/lib/logger/server-logger";
import { orNull } from "@/lib/errors/not-found";
import { buildMetadata } from "@/lib/seo/metadata";

// No pages are built ahead of time: each is rendered on first request, then cached and revalidated.
export const generateStaticParams = async () => [];

type Props = { params: Promise<{ slug: string }> };

const SEP = "·";
const excerpt = (text: string, max = 160) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await orNull(getProduct(slug));
  if (!product) return {};
  const t = await getTranslations("product");
  return buildMetadata({
    title: product.name,
    description: excerpt(product.description ?? t("metaFallback", { name: product.name })),
    path: ROUTES.product(slug),
    ...(product.images[0] ? { image: product.images[0].url } : {}),
  });
}

async function loadRelated(slug: string) {
  try {
    return await getRelatedProducts(slug);
  } catch (error) {
    logger.warn("product.related.failed", { slug, ...errorContext(error) }); // never break the page for a secondary list
    return [];
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await orNull(getProduct(slug));
  if (!product) notFound();

  const [t, tb, related] = await Promise.all([
    getTranslations("product"),
    getTranslations("catalog.breadcrumbs"),
    loadRelated(slug),
  ]);
  const site = getEnv().SITE_URL;

  return (
    <Container className="space-y-10 pb-8">
      <Breadcrumbs
        items={[
          { label: tb("home"), href: ROUTES.home },
          { label: product.category.name, href: ROUTES.category(product.category.slug) },
          { label: product.name },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <div className="space-y-5">
          <h1 className="text-3xl font-black">{product.name}</h1>
          <p className="text-slate">
            {product.brand ? (
              <>
                <span>{t("brandLabel")}</span>{" "}
                <span className="font-semibold text-ink">{product.brand.name}</span>
                <span aria-hidden="true"> {SEP} </span>
              </>
            ) : null}
            <span>{t("skuLabel")}</span>{" "}
            <span className="font-code text-ink" dir="ltr">
              {product.sku}
            </span>
          </p>
          <PriceBlock product={product} />
        </div>
      </div>
      {product.description ? (
        <section aria-labelledby="desc-title">
          <h2 id="desc-title" className="mb-3 text-2xl font-black">
            {t("description")}
          </h2>
          <p className="max-w-prose text-lg">{product.description}</p>
        </section>
      ) : null}
      <div className="grid gap-10 lg:grid-cols-2">
        <SpecsTable product={product} />
        <FitmentList product={product} />
      </div>
      {related.length > 0 ? (
        <section aria-labelledby="related-title">
          <h2 id="related-title" className="mb-4 text-2xl font-black">
            {t("related")}
          </h2>
          <ProductGrid items={related.slice(0, 4)} />
        </section>
      ) : null}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku: product.sku,
          ...(product.partNumber ? { mpn: product.partNumber } : {}),
          ...(product.description ? { description: product.description } : {}),
          ...(product.images.length ? { image: product.images.map((image) => image.url) } : {}),
          ...(product.brand ? { brand: { "@type": "Brand", name: product.brand.name } } : {}),
          category: product.category.name,
          inLanguage: SITE.inLanguage,
          offers: {
            "@type": "Offer",
            url: new URL(ROUTES.product(slug), site).toString(),
            // Prices are integer toman; schema.org wants an ISO currency, so convert to rial (x10).
            priceCurrency: "IRR",
            price: String(product.price * 10),
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }}
      />
    </Container>
  );
}
