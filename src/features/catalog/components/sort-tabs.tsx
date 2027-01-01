import Link from "next/link";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/cn";
import type { ListParams } from "@/schemas/catalog.schema";

import { listHref } from "../list-url";

// i18n-used-prefix: catalog.list.sort.
type Sort = "relevance" | "newest" | "popular" | "price_asc" | "price_desc";

export function SortTabs({
  basePath,
  params,
  options,
  current,
}: {
  basePath: string;
  params: ListParams;
  options: readonly Sort[];
  current: Sort;
}) {
  const t = useTranslations("catalog.list");
  return (
    <nav aria-label={t("sortLabel")} className="flex flex-wrap items-center gap-1">
      <span className="me-2 text-sm font-semibold text-slate">{t("sortLabel")}:</span>
      {options.map((sort) => (
        <Link
          key={sort}
          href={listHref(basePath, params, { sort: sort === options[0] ? undefined : sort })}
          {...(sort === current ? { "aria-current": "page" as const } : {})}
          className={cn(
            "inline-flex min-h-11 items-center rounded-md px-3 font-semibold",
            sort === current ? "bg-ink text-tint" : "text-slate hover:bg-tint hover:text-ink",
          )}
        >
          {t(`sort.${sort}`)}
        </Link>
      ))}
    </nav>
  );
}
