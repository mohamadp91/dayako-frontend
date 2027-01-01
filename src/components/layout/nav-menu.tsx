"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import ChevronDown from "@/assets/icons/chevron-down.svg";
import CloseIcon from "@/assets/icons/close.svg";
import MenuIcon from "@/assets/icons/menu.svg";
import { NAV_LINKS } from "@/config/nav";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/cn";
import styles from "@styles/layouts/masthead.module.css";

type NavCategory = { slug: string; name: string };
type Props = { variant: "desktop" | "mobile"; categories: NavCategory[] };

const FOCUSABLE = "a[href], button:not([disabled]), input, [tabindex]:not([tabindex='-1'])";

/**
 * Disclosure pattern: a button with aria-expanded/aria-controls. Closes on Esc, outside click and
 * route change (open state is keyed to the pathname, so navigating closes it without an effect).
 * The panel stays in the DOM (hidden), and a plain "all categories" link is always reachable.
 */
export function NavMenu({ variant, categories }: Props) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const panelId = useId();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const close = (returnFocus: boolean) => {
    setOpenFor(null);
    if (returnFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (variant === "desktop" && !rootRef.current?.contains(event.target as Node))
        setOpenFor(null);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenFor(null);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, variant]);

  useEffect(() => {
    if (variant !== "mobile" || !open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // lock scroll while the full-screen menu is open
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, variant]);

  const trapFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (variant !== "mobile" || event.key !== "Tab") return;
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const categoryLinks = (
    <>
      {categories.map((category) => (
        <Link key={category.slug} href={ROUTES.category(category.slug)} className={styles.navLink}>
          {category.name}
        </Link>
      ))}
      <Link href={ROUTES.categories} className={cn(styles.navLink, "font-bold text-navy")}>
        {t("allCategories")}
      </Link>
    </>
  );

  if (variant === "mobile") {
    return (
      <div className="md:hidden">
        <button
          ref={buttonRef}
          type="button"
          className={styles.iconButton}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t("openMenu")}
          onClick={() => setOpenFor(pathname)}
        >
          <MenuIcon className="size-6" aria-hidden="true" />
        </button>
        <div
          id={panelId}
          ref={panelRef}
          hidden={!open}
          role="dialog"
          aria-modal="true"
          aria-label={t("mainNav")}
          className={styles.mobilePanel}
          onKeyDown={trapFocus}
        >
          <button
            type="button"
            className={styles.iconButton}
            aria-label={t("closeMenu")}
            onClick={() => close(true)}
          >
            <CloseIcon className="size-6" aria-hidden="true" />
          </button>
          <nav className="mt-4 flex flex-col" aria-label={t("mainNav")}>
            <p className="px-3 font-bold text-slate">{t("categories")}</p>
            {categoryLinks}
            <hr className="my-3 border-rule" />
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={styles.navLink}
                {...(isCurrent(link.href) ? { "aria-current": "page" as const } : {})}
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <nav aria-label={t("mainNav")} className={styles.navInner}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.catButton}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpenFor(open ? null : pathname)}
        >
          {t("categories")}
          <ChevronDown
            className={cn("size-5 transition-transform", open && "rotate-180")}
            aria-hidden="true"
          />
        </button>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={styles.navLink}
            {...(isCurrent(link.href) ? { "aria-current": "page" as const } : {})}
          >
            {t(link.labelKey)}
          </Link>
        ))}
      </nav>
      <div id={panelId} ref={panelRef} hidden={!open} className={styles.panel}>
        <div className="grid gap-1 p-4 sm:grid-cols-2 lg:grid-cols-4">{categoryLinks}</div>
      </div>
    </div>
  );
}
