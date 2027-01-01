// Namespaces are loaded per area so admin strings never ship to public pages (contract 6.1.3).
export const PUBLIC_NAMESPACES = [
  "common",
  "nav",
  "footer",
  "errors",
  "validation",
  "seo",
  "home",
  "vehicle",
  "auth",
  "account",
  "catalog",
  "product",
  "search",
] as const;
export const DEV_NAMESPACES = ["specimen"] as const;

// What Client Components actually read; only these reach the browser.
export const CLIENT_NAMESPACES = [
  "common",
  "nav",
  "errors",
  "validation",
  "vehicle",
  "auth",
  "search",
] as const;

export type Namespace = (typeof PUBLIC_NAMESPACES)[number] | (typeof DEV_NAMESPACES)[number];

export const DEFAULT_LOCALE = "fa";
