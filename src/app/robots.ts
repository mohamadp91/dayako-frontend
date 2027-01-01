import type { MetadataRoute } from "next";

import { getEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const site = getEnv().SITE_URL;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/search", "/cart", "/checkout", "/account", "/login"],
      },
    ],
    sitemap: `${site}/sitemap.xml`,
  };
}
