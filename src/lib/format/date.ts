const JALALI = "fa-IR-u-ca-persian";
const GREGORIAN = "fa-IR-u-ca-gregory";

const jalaliShort = new Intl.DateTimeFormat(JALALI, {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const jalaliLong = new Intl.DateTimeFormat(JALALI, {
  year: "numeric",
  month: "long",
  day: "numeric",
});
const gregorianShort = new Intl.DateTimeFormat(GREGORIAN, {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Backend timestamps are Gregorian ISO strings; the UI shows Jalali. */
export const formatJalaliDate = (iso: string): string => jalaliShort.format(new Date(iso));
export const formatJalaliLong = (iso: string): string => jalaliLong.format(new Date(iso));
export const formatGregorianDate = (iso: string): string => gregorianShort.format(new Date(iso));

/** Current Jalali year in Persian digits, for the footer copyright. */
export const currentJalaliYear = (now = new Date()): string =>
  new Intl.DateTimeFormat(JALALI, { year: "numeric" }).format(now);

/** Current Jalali year as a number (e.g. 1405), for year pickers. */
export function currentJalaliYearNumber(now = new Date()): number {
  const part = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { year: "numeric" })
    .formatToParts(now)
    .find((p) => p.type === "year");
  return Number.parseInt(part?.value ?? "1405", 10);
}
