import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { Price } from "@/components/ui/price";
import { formatGregorianDate, formatJalaliDate } from "@/lib/format/date";

// Dev-only route that verifies Persian digits, half-space and font weights before the fonts are frozen.
export default async function SpecimenPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const t = await getTranslations("specimen");
  const sample = "2026-12-30T00:00:00.000Z";
  const SAMPLE_SKU = "DK-10482";

  return (
    <Container className="space-y-4 py-10">
      <h1 className="text-3xl font-black">{t("title")}</h1>
      <p className="text-xl">{t("digits")}</p>
      <p className="text-xl">{t("halfSpace")}</p>
      <p className="text-xl">{t("price", { price: "۲٬۴۰۰٬۰۰۰" })}</p>
      <p className="text-xl">
        <Price amount={2400000} />
      </p>
      <p className="text-xl">
        {t("date", { date: `${formatJalaliDate(sample)} / ${formatGregorianDate(sample)}` })}
      </p>
      <p className="space-x-3">
        <span className="font-normal">{t("weights")}</span>
        <span className="font-medium">{t("weights")}</span>
        <span className="font-black">{t("weights")}</span>
      </p>
      <p>
        {t("sku")}: <span className="font-code">{SAMPLE_SKU}</span>
      </p>
    </Container>
  );
}
