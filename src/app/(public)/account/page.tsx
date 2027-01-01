import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { ROUTES } from "@/config/routes";
import { LogoutButton } from "@/features/auth";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata() {
  const t = await getTranslations("account");
  return buildMetadata({ title: t("title"), path: ROUTES.account, noindex: true });
}

// Minimal in this branch (proves login, guards and logout); orders, addresses and vehicles arrive in branch 3.
export default async function AccountPage() {
  const session = await requireSession({ next: ROUTES.account });
  const t = await getTranslations("account");

  return (
    <Container className="max-w-2xl space-y-4 py-12">
      <h1 className="text-3xl font-black">{t("title")}</h1>
      <p dir="ltr" className="text-start text-lg">
        {t("mobile", { mobile: session.mobile })}
      </p>
      <p className="text-slate">{t("soon")}</p>
      <LogoutButton label={t("logout")} />
    </Container>
  );
}
