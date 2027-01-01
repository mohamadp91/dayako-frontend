import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { FOOTER_COLUMNS, LEGAL_LINKS } from "@/config/nav";
import { SITE } from "@/config/site";
import { currentJalaliYear } from "@/lib/format/date";
import styles from "@styles/layouts/footer.module.css";

import { Container } from "./container";

export async function Footer() {
  const [t, tc] = await Promise.all([getTranslations("footer"), getTranslations("common")]);
  const { phone, address } = SITE.contact;

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div>
            <p className="mb-2 text-2xl font-black text-surface">{tc("siteName")}</p>
            <p>{t("tagline")}</p>
            {phone ? <p className="mt-3">{t("phone", { value: phone })}</p> : null}
            {address ? <p>{t("address", { value: address })}</p> : null}
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.headingKey} aria-labelledby={`footer-${column.headingKey}`}>
              <p id={`footer-${column.headingKey}`} className={styles.heading}>
                {t(column.headingKey)}
              </p>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.link}>
                      {t(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={styles.bottom}>
          <p>{t("copyright", { year: currentJalaliYear() })}</p>
          <ul className="flex flex-wrap gap-x-4">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={styles.link}>
                  {t(link.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <a
              href={SITE.credit.href}
              className={styles.link}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("credit")} <bdi dir="ltr">{SITE.credit.name}</bdi>
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
