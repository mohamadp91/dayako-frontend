import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ROUTES } from "@/config/routes";
import { LoginForm } from "@/features/auth";
import { safeNextPath } from "@/lib/auth/next-path";
import { getSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { first, type RawSearchParams } from "@/lib/url/search-params";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return buildMetadata({ title: t("side.title"), path: ROUTES.login, noindex: true });
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const params = await searchParams;
  const next = safeNextPath(first(params, "next"));
  if (await getSession()) redirect(next);

  const [t, tc] = await Promise.all([getTranslations("auth"), getTranslations("common")]);

  return (
    <>
      <section className="hidden bg-ink p-12 text-tint md:flex md:flex-col md:justify-center">
        <Link href={ROUTES.home} className="mb-10 text-3xl font-black text-surface">
          {tc("siteName")}
        </Link>
        <h1 className="text-4xl font-black text-surface">{t("side.title")}</h1>
        <p className="mt-2 text-xl text-gold">{t("side.subtitle")}</p>
        <p className="mt-5 max-w-md text-lg">{t("side.body")}</p>
        <ul className="mt-8 space-y-3 text-lg">
          <li>{t("side.track")}</li>
          <li>{t("side.request")}</li>
          <li>{t("side.garage")}</li>
        </ul>
      </section>
      <section className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-6">
          <Link href={ROUTES.home} className="text-2xl font-black md:hidden">
            {tc("siteName")}
          </Link>
          <LoginForm next={next === ROUTES.home ? undefined : next} />
          <p className="text-sm text-slate">
            {t.rich("legal", {
              terms: (chunks) => (
                <Link href={ROUTES.terms} className="font-semibold text-navy underline">
                  {chunks}
                </Link>
              ),
              privacy: (chunks) => (
                <Link href={ROUTES.privacy} className="font-semibold text-navy underline">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </section>
    </>
  );
}
