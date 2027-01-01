import { useTranslations } from "next-intl";

import { ButtonLink } from "./button";
import { TextLink } from "./text-link";

type Props = {
  /** Link to the next page, or null on the last page. */
  nextHref: string | null;
  /** Link to the first page; shown when the current page was reached with a cursor. */
  firstHref: string | null;
};

/** Cursor pagination has no totals and no "previous": next link, a way back to the start, and the browser's back button. */
export function CursorPager({ nextHref, firstHref }: Props) {
  const t = useTranslations("catalog.pager");
  if (!nextHref && !firstHref) return null;
  return (
    <nav
      aria-label={t("label")}
      className="mt-10 flex flex-wrap items-center justify-between gap-4"
    >
      {firstHref ? <TextLink href={firstHref}>{t("first")}</TextLink> : <span />}
      {nextHref ? (
        <ButtonLink href={nextHref} variant="secondary" rel="next">
          {t("next")}
        </ButtonLink>
      ) : null}
    </nav>
  );
}
