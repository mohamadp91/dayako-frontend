export const ROUTES = {
  home: "/",
  products: "/products",
  categories: "/categories",
  category: (slug: string) => `/categories/${encodeURIComponent(slug)}`,
  brands: "/brands",
  brand: (slug: string) => `/brands/${encodeURIComponent(slug)}`,
  product: (slug: string) => `/products/${encodeURIComponent(slug)}`,
  search: "/search",
  cart: "/cart",
  account: "/account",
  login: "/login",
  requestPart: "/request-part",
  trackOrder: "/track-order",
  blog: "/blog",
  about: "/about",
  contact: "/contact",
  faq: "/faq",
  shipping: "/shipping",
  returns: "/returns",
  terms: "/terms",
  privacy: "/privacy",
  roshna: "/roshna",
  admin: "/admin",
} as const;

/** Paths that need a session; src/proxy.ts redirects to login or refreshes tokens for them. */
export const PROTECTED_PREFIXES = ["/account", "/cart", "/checkout", "/orders", "/admin"] as const;
