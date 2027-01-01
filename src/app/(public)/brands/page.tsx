import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ROUTES } from "@/config/routes";
import { getVehicleCatalog, VehiclePicker } from "@/features/catalog";
import { currentJalaliYearNumber } from "@/lib/format/date";
import { buildMetadata } from "@/lib/seo/metadata";
import cardStyles from "@styles/components/card.module.css";

export async function generateMetadata() {
  const t = await getTranslations("catalog.brandsPage");
  return buildMetadata({ title: t("title"), description: t("lead"), path: ROUTES.brands });
}

export default async function BrandsPage() {
  const [t, tv, tb, tc, catalog] = await Promise.all([
    getTranslations("catalog.brandsPage"),
    getTranslations("vehicle"),
    getTranslations("catalog.breadcrumbs"),
    getTranslations("home.brands"),
    getVehicleCatalog(),
  ]);
  return (
    <Container className="space-y-8 pb-8">
      <div>
        <Breadcrumbs items={[{ label: tb("home"), href: ROUTES.home }, { label: tb("brands") }]} />
        <h1 className="text-3xl font-black">{t("title")}</h1>
        <p className="mt-2 text-slate">{t("lead")}</p>
      </div>
      <section
        aria-labelledby="pick-vehicle"
        className="rounded-lg border border-rule bg-surface p-5"
      >
        <h2 id="pick-vehicle" className="text-xl font-black">
          {tv("title")}
        </h2>
        <p className="mb-4 text-slate">{tv("hint")}</p>
        <VehiclePicker
          brands={catalog}
          currentYear={currentJalaliYearNumber()}
          action={ROUTES.products}
          idPrefix="brands"
        />
      </section>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyleType: "none" }}>
        {catalog.map((brand) => (
          <li key={brand.id}>
            <Link
              href={ROUTES.brand(brand.slug)}
              className={`${cardStyles.card} flex min-h-24 items-center justify-between p-5 hover:bg-tint`}
            >
              <span className="text-xl font-black">{brand.name}</span>
              <span className="font-semibold text-navy">{tc("view")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
