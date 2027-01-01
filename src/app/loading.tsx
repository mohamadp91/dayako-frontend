import { useTranslations } from "next-intl";

import { Container } from "@/components/layout/container";

export default function Loading() {
  const t = useTranslations("common");
  return (
    <Container className="py-16">
      <p role="status" className="text-slate">
        {t("loading")}
      </p>
    </Container>
  );
}
