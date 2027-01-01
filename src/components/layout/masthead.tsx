import Link from "next/link";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import CartIcon from "@/assets/icons/cart.svg";
import SearchIcon from "@/assets/icons/search.svg";
import UserIcon from "@/assets/icons/user.svg";
import { ROUTES } from "@/config/routes";
import { getCategories } from "@/lib/api/endpoints/catalog";
import { errorContext, logger } from "@/lib/logger/server-logger";
import styles from "@styles/layouts/masthead.module.css";

import { Container } from "./container";
import { NavMenu } from "./nav-menu";

async function loadNavCategories() {
  try {
    const categories = await getCategories();
    return categories
      .filter((category) => category.isActive && category.parentId === null)
      .sort((a, b) => a.position - b.position)
      .map(({ slug, name }) => ({ slug, name }));
  } catch (error) {
    // The shell must render even when the API is down; the plain "all categories" link remains.
    logger.warn("masthead.categories.failed", errorContext(error));
    return [];
  }
}

/** `search` is a slot filled by the layout, because components must not import features. */
export async function Masthead({ search }: { search: ReactNode }) {
  const [t, tc, categories] = await Promise.all([
    getTranslations("nav"),
    getTranslations("common"),
    loadNavCategories(),
  ]);

  return (
    <header>
      <div className={styles.topbar}>
        <Container className={styles.topbarInner}>
          <p>{t("promo")}</p>
          <p className="hidden sm:block">
            {t("needHelp")}{" "}
            <Link
              href={ROUTES.contact}
              className="font-bold text-gold underline-offset-4 hover:underline"
            >
              {t("partAdvice")}
            </Link>
          </p>
        </Container>
      </div>
      <div className={styles.header}>
        <Container className={styles.headerInner}>
          <NavMenu variant="mobile" categories={categories} />
          <Link href={ROUTES.home} className={styles.logo}>
            {tc("siteName")}
          </Link>
          <div className="ms-auto hidden max-w-xl flex-1 md:block">{search}</div>
          <Link
            href={ROUTES.search}
            className={`${styles.iconButton} ms-auto md:hidden`}
            aria-label={tc("search")}
          >
            <SearchIcon className="size-6" aria-hidden="true" />
          </Link>
          <Link href={ROUTES.cart} className={styles.iconButton} aria-label={tc("cart")}>
            <CartIcon className="size-6" aria-hidden="true" />
          </Link>
          <Link
            href={ROUTES.account}
            className={`${styles.iconButton} hidden sm:inline-flex`}
            aria-label={tc("account")}
          >
            <UserIcon className="size-6" aria-hidden="true" />
          </Link>
        </Container>
      </div>
      <div className={styles.nav}>
        <Container>
          <NavMenu variant="desktop" categories={categories} />
        </Container>
      </div>
    </header>
  );
}
