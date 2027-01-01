"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import SearchIcon from "@/assets/icons/search.svg";
import { formatToman } from "@/lib/format/number";
import { suggestSchema } from "@/schemas/catalog.schema";
import type { z } from "zod";

type Suggestions = z.infer<typeof suggestSchema>;
type Option = {
  id: string;
  href: string;
  label: string;
  group: "products" | "categories" | "brands";
  price?: number;
};

// i18n-used: search.products search.categories search.brands
const DEBOUNCE_MS = 250;

/** Search with suggestions. Without JavaScript it is a plain GET form to /search. */
export function SearchBox({
  className,
  variant = "header",
}: {
  className?: string;
  variant?: "header" | "page";
}) {
  const t = useTranslations("search");
  const tc = useTranslations("common");
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [data, setData] = useState<Suggestions | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const term = query.trim();
  const searchable = term.length >= 2;

  useEffect(() => {
    if (!searchable) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("suggest failed");
        setData(suggestSchema.parse(await response.json()));
        setStatus("idle");
        setActive(-1);
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, searchable]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const options: Option[] =
    searchable && data
      ? [
          ...data.products.map((p) => ({
            id: `p-${p.slug}`,
            href: `/products/${p.slug}`,
            label: p.name,
            group: "products" as const,
            price: p.price,
          })),
          ...data.categories.map((c) => ({
            id: `c-${c.slug}`,
            href: `/categories/${c.slug}`,
            label: c.name,
            group: "categories" as const,
          })),
          ...data.brands.map((b) => ({
            id: `b-${b.slug}`,
            href: `/brands/${b.slug}`,
            label: b.name,
            group: "brands" as const,
          })),
        ]
      : [];
  const showPanel = open && searchable;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") return setOpen(false);
    if (!options.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + options.length) % options.length);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      const option = options[active];
      if (option) {
        setOpen(false);
        router.push(option.href);
      }
    }
  };

  const groups = (["products", "categories", "brands"] as const)
    .map((group) => ({ group, items: options.filter((o) => o.group === group) }))
    .filter((g) => g.items.length);

  return (
    <form
      ref={rootRef}
      action="/search"
      method="get"
      role="search"
      className={`relative ${className ?? ""}`}
    >
      <label htmlFor={`${listId}-q`} className="sr-only">
        {t("label")}
      </label>
      <div className="flex gap-2">
        <input
          id={`${listId}-q`}
          name="q"
          type="search"
          autoComplete="off"
          value={query}
          placeholder={tc("searchPlaceholder")}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          {...(active >= 0 && options[active]
            ? { "aria-activedescendant": `${listId}-${options[active].id}` }
            : {})}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={`h-11 min-w-0 flex-1 rounded-md border border-steel bg-surface px-4 ${variant === "page" ? "h-12 text-lg" : ""}`}
        />
        <button
          type="submit"
          aria-label={t("submit")}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-rule bg-surface hover:bg-tint"
        >
          <SearchIcon className="size-6" aria-hidden="true" />
        </button>
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={t("suggestions")}
        hidden={!showPanel}
        className="absolute inset-x-0 top-full z-30 mt-1 max-h-96 overflow-y-auto rounded-lg border border-rule bg-surface p-2 shadow-popover"
      >
        {status === "loading" && options.length === 0 ? (
          <p role="status" className="px-3 py-2 text-slate">
            {t("loading")}
          </p>
        ) : null}
        {status === "error" ? (
          <p role="status" className="px-3 py-2 text-danger">
            {t("error")}
          </p>
        ) : null}
        {status !== "loading" && status !== "error" && options.length === 0 ? (
          <p role="status" className="px-3 py-2 text-slate">
            {t("none")}
          </p>
        ) : null}
        {groups.map(({ group, items }) => (
          <div key={group} role="group" aria-label={t(group)}>
            <p className="px-3 pt-2 text-sm font-bold text-slate">{t(group)}</p>
            {items.map((option) => (
              <Link
                key={option.id}
                id={`${listId}-${option.id}`}
                role="option"
                aria-selected={options[active]?.id === option.id}
                href={option.href}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-md px-3 hover:bg-tint ${options[active]?.id === option.id ? "bg-tint" : ""}`}
              >
                <span>{option.label}</span>
                {option.price !== undefined ? (
                  <span className="text-sm text-slate">
                    <bdi>{formatToman(option.price)}</bdi> {tc("tomanUnit")}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </form>
  );
}
