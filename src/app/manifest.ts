import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";

import { SITE } from "@/config/site";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [tc, ts] = await Promise.all([getTranslations("common"), getTranslations("seo")]);
  return {
    name: ts("defaultTitle"),
    short_name: tc("siteName"),
    start_url: "/",
    display: "standalone",
    lang: SITE.locale,
    dir: "rtl",
    background_color: "#f6f2e7",
    theme_color: SITE.themeColor,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
