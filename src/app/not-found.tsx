import { getTranslations } from "next-intl/server";

import { ErrorState } from "@/components/feedback/error-state";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

export default async function NotFound() {
  const [t, tc] = await Promise.all([getTranslations("errors.page"), getTranslations("common")]);
  return (
    <ErrorState title={t("notFoundTitle")} body={t("notFoundBody")}>
      <ButtonLink href={ROUTES.home}>{tc("home")}</ButtonLink>
    </ErrorState>
  );
}
