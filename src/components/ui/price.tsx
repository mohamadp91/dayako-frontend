import { useTranslations } from "next-intl";

import { formatToman } from "@/lib/format/number";

/** Integer toman with Persian digits. `<bdi>` keeps the number intact inside mixed text. */
export function Price({ amount, className }: { amount: number; className?: string }) {
  const t = useTranslations("common");
  return (
    <span className={className}>
      <bdi>{formatToman(amount)}</bdi> {t("tomanUnit")}
    </span>
  );
}
