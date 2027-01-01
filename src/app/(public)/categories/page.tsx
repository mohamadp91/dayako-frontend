import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ROUTES } from "@/config/routes";
import { getNavCategories } from "@/features/catalog";
import { formatOrdinal } from "@/lib/format/number";
import { buildMetadata } from "@/lib/seo/metadata";
import cardStyles from "@styles/components/card.module.css";

export async function generateMetadata() {
  const t = await getTranslations("catalog.categoryPage");
  return buildMetadata({ title: t("title"), description: t("lead"), path: ROUTES.categories });
}

export default async function CategoriesPage() {
  const [t, tb, categories] = await Promise.all([
    getTranslations("catalog.categoryPage"),
    getTranslations("catalog.breadcrumbs"),
    getNavCategories(),
  ]);
  return (
    <Container className="pb-8">
      <Breadcrumbs
        items={[{ label: tb("home"), href: ROUTES.home }, { label: tb("categories") }]}
      />
      <h1 className="text-3xl font-black">{t("title")}</h1>
      <p className="mt-2 text-slate">{t("lead")}</p>
      <ul
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        style={{ listStyleType: "none" }}
      >
        {categories.map((category, index) => (
          <li key={category.id}>
            <Link
              href={ROUTES.category(category.slug)}
              className={`${cardStyles.card} flex h-full min-h-32 flex-col justify-between p-5 hover:bg-tint`}
            >
              <span className="font-code text-sm text-slate">{formatOrdinal(index + 1)}</span>
              <span className="text-xl font-black">{category.name}</span>
              <span className="font-semibold text-navy">{t("view")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
