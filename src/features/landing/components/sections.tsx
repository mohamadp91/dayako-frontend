import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { formatOrdinal } from "@/lib/format/number";
import type { Category } from "@/types";
import cardStyles from "@styles/components/card.module.css";

export function Hero() {
  const t = useTranslations("home.hero");
  return (
    <section className="bg-ink text-tint">
      <Container className="py-14 md:py-20">
        <p className="font-semibold text-gold">{t("kicker")}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-black text-surface md:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-2xl text-lg">{t("body")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={ROUTES.products}>{t("browse")}</ButtonLink>
          <ButtonLink href={ROUTES.requestPart} variant="onDark">
            {t("request")}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}

/** The vehicle picker is passed in as a slot (it comes from the catalog feature). */
export function VehicleBand({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby="vehicle-band" className="border-b border-rule bg-surface">
      <Container className="py-6">
        <h2 id="vehicle-band" className="text-xl font-black">
          {title}
        </h2>
        <p className="mb-4 text-slate">{hint}</p>
        {children}
      </Container>
    </section>
  );
}

// i18n-used-prefix: home.trust.items.
const TRUST = ["original", "price", "shipping", "mechanics"] as const;

export function TrustPoints() {
  const tTrust = useTranslations("home.trust");
  return (
    <section aria-labelledby="trust-title">
      <Container className="py-12">
        <h2 id="trust-title" className="sr-only">
          {tTrust("heading")}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyleType: "none" }}>
          {TRUST.map((key, index) => (
            <li key={key} className="border-t-2 border-gold pt-4">
              <span className="font-code text-sm text-slate">{formatOrdinal(index + 1)}</span>
              <h3 className="text-lg font-black">{tTrust(`items.${key}.title`)}</h3>
              <p className="text-slate">{tTrust(`items.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function SectionHeader({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 id={id} className="text-2xl font-black">
        {title}
      </h2>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center font-semibold text-navy underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const tCats = useTranslations("home.categories");
  if (categories.length === 0) return null;
  return (
    <section aria-labelledby="cats-title" className="bg-paper">
      <Container className="py-6">
        <SectionHeader
          id="cats-title"
          title={tCats("title")}
          href={ROUTES.categories}
          linkLabel={tCats("all")}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyleType: "none" }}>
          {categories.map((category, index) => (
            <li key={category.id}>
              <Link
                href={ROUTES.category(category.slug)}
                className={`${cardStyles.card} flex min-h-28 flex-col justify-between p-5 hover:bg-tint`}
              >
                <span className="font-code text-sm text-slate">{formatOrdinal(index + 1)}</span>
                <span className="text-lg font-black">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function ProductSection({
  id,
  title,
  href,
  linkLabel,
  children,
}: {
  id: string;
  title: string;
  href: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <Container className="py-8">
        <SectionHeader id={id} title={title} href={href} linkLabel={linkLabel} />
        {children}
      </Container>
    </section>
  );
}

export function BrandStrip({ brands }: { brands: { id: string; slug: string; name: string }[] }) {
  const tBrands = useTranslations("home.brands");
  if (brands.length === 0) return null;
  return (
    <section aria-labelledby="brands-title">
      <Container className="py-8">
        <SectionHeader
          id="brands-title"
          title={tBrands("title")}
          href={ROUTES.brands}
          linkLabel={tBrands("all")}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyleType: "none" }}>
          {brands.map((brand) => (
            <li key={brand.id}>
              <Link
                href={ROUTES.brand(brand.slug)}
                className={`${cardStyles.card} flex min-h-20 items-center justify-between p-5 hover:bg-tint`}
              >
                <span className="text-lg font-black">{brand.name}</span>
                <span className="font-semibold text-navy">{tBrands("view")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function RequestBanner() {
  const tReq = useTranslations("home.request");
  return (
    <section aria-labelledby="req-title" className="bg-navy text-tint">
      <Container className="flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 id="req-title" className="text-2xl font-black text-surface">
            {tReq("title")}
          </h2>
          <p className="mt-2">{tReq("body")}</p>
        </div>
        <ButtonLink href={ROUTES.requestPart}>{tReq("cta")}</ButtonLink>
      </Container>
    </section>
  );
}
