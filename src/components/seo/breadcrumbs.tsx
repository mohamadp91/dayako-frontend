import Link from "next/link";
import { useTranslations } from "next-intl";

import { getEnv } from "@/config/env";

import { JsonLd } from "./json-ld";

export type Crumb = { label: string; href?: string };

/** Visible breadcrumbs plus BreadcrumbList JSON-LD. The last crumb is the current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const t = useTranslations("catalog.breadcrumbs");
  const site = getEnv().SITE_URL;
  return (
    <>
      <nav aria-label={t("label")} className="py-4 text-sm text-slate">
        <ol className="flex flex-wrap items-center gap-x-2" style={{ listStyleType: "none" }}>
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center gap-x-2">
              {item.href && index < items.length - 1 ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-ink">
                  {item.label}
                </span>
              )}
              {index < items.length - 1 ? <span aria-hidden="true">/</span> : null}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            ...(item.href ? { item: new URL(item.href, site).toString() } : {}),
          })),
        }}
      />
    </>
  );
}
