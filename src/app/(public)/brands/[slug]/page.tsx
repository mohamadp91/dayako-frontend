import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ROUTES } from "@/config/routes";
import { getVehicleCatalog, VehiclePicker } from "@/features/catalog";
import { currentJalaliYearNumber } from "@/lib/format/date";
import { buildMetadata } from "@/lib/seo/metadata";

// No pages are built ahead of time: each is rendered on first request, then cached and revalidated.
export const generateStaticParams = async () => [];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const brand = (await getVehicleCatalog()).find((b) => b.slug === slug);
  return brand ? buildMetadata({ title: brand.name, path: ROUTES.brand(slug) }) : {};
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const [t, tb, catalog] = await Promise.all([
    getTranslations("catalog.brandsPage"),
    getTranslations("catalog.breadcrumbs"),
    getVehicleCatalog(),
  ]);
  const brand = catalog.find((b) => b.slug === slug);
  if (!brand) notFound();

  return (
    <Container className="max-w-3xl space-y-6 pb-8">
      <Breadcrumbs
        items={[
          { label: tb("home"), href: ROUTES.home },
          { label: tb("brands"), href: ROUTES.brands },
          { label: brand.name },
        ]}
      />
      <h1 className="text-3xl font-black">{t("pickTitle", { brand: brand.name })}</h1>
      <div className="rounded-lg border border-rule bg-surface p-5">
        <VehiclePicker
          brands={[brand]}
          initialBrandId={brand.id}
          currentYear={currentJalaliYearNumber()}
          action={ROUTES.products}
          idPrefix="brand"
        />
      </div>
    </Container>
  );
}
