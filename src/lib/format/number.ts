const LOCALE = "fa-IR";

const numberFormat = new Intl.NumberFormat(LOCALE);

/** Persian digits with grouping: 2400000 -> ۲٬۴۰۰٬۰۰۰. All prices are integer toman. */
export function formatToman(amount: number): string {
  return numberFormat.format(amount);
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatRating(value: number): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

const plain = new Intl.NumberFormat(LOCALE, { useGrouping: false });
/** Years and codes: Persian digits without a thousands separator (۱۴۰۵). */
export const formatYear = (year: number): string => plain.format(year);

/** Two-digit Persian ordinal for decorative numbering: 1 -> ۰۱. */
export const formatOrdinal = (n: number): string => formatYear(n).padStart(2, formatYear(0));
