"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { reportClientError } from "@/lib/logger/client-reporter";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors.page");
  const tc = useTranslations("common");

  useEffect(() => {
    reportClientError(error, error.digest); // the digest matches the server log line
  }, [error]);

  return (
    <ErrorState title={t("errorTitle")} body={t("errorBody")}>
      <Button onClick={reset}>{tc("retry")}</Button>
      <ButtonLink href={ROUTES.home} variant="secondary">
        {tc("home")}
      </ButtonLink>
    </ErrorState>
  );
}
