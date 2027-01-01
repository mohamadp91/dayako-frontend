import { useTranslations } from "next-intl";

/** First focusable element on every page. */
export function SkipLink() {
  const t = useTranslations("common");
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-gold focus:px-4 focus:py-3 focus:font-bold focus:text-ink"
    >
      {t("skipToContent")}
    </a>
  );
}
