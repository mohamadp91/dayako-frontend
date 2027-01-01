import "server-only";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getEnv } from "@/config/env";
import { SITE } from "@/config/site";

type BuildMetadataInput = {
  title?: string;
  description?: string;
  /** Path of the canonical URL, e.g. "/products/brake-pad". */
  path: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
};

/** The only way pages produce metadata (no hand-written metadata objects). */
export async function buildMetadata(input: BuildMetadataInput): Promise<Metadata> {
  const [t, tc] = await Promise.all([getTranslations("seo"), getTranslations("common")]);
  const env = getEnv();
  const site = tc("siteName");
  const title = input.title ? t("titleTemplate", { page: input.title, site }) : t("defaultTitle");
  const description = input.description ?? t("defaultDescription");
  const canonical = new URL(input.path, env.SITE_URL).toString();
  const image = input.image ?? "/images/og-default.png";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: input.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      locale: SITE.localeTag,
      siteName: site,
      title,
      description,
      url: canonical,
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
