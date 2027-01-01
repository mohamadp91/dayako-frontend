// Values only. User-visible text lives in messages/fa/*.json.
/** Global prefix of the Dayako API (health endpoints are the exception). */
export const API_PREFIX = "/api/v1";

export const SITE = {
  locale: "fa",
  localeTag: "fa_IR",
  inLanguage: "fa-IR",
  themeColor: "#0b1b3a",
  /** Default page size for lists (the backend caps pageSize at 100). */
  pageSize: 20,
  /** Contact details come from the settings API later; empty values are hidden. */
  contact: { phone: "", address: "" },
  credit: { name: "nodeforge.ir", href: "https://nodeforge.ir" },
} as const;
