# Decision log

Format: context, choice, reason. Priority when stuck: performance, security, developability, simplicity.

## D-001 Dependencies (branch 1)

`next`, `react`, `react-dom` (framework); `next-intl` (JSON messages, RSC support); `zod` (all validation, shared by forms, actions, API parsing); `clsx` + `tailwind-merge` (`cn()`); `server-only`, `client-only` (module boundaries). Dev: `typescript`, `tailwindcss` + `@tailwindcss/postcss`, `@svgr/webpack` (icons), `eslint` 9 + `eslint-config-next` + `typescript-eslint` + `eslint-plugin-boundaries` + `eslint-plugin-i18next` (contract lint rules), `prettier` + Tailwind plugin.
**Deferred to the branch that first uses them:** `zustand` (branch 2, session mirror), `react-hook-form` + `@hookform/resolvers` (branch 2, login), `sanitize-html` and `quill` (only if the blog editor in branch 5 needs them; the backend has no rich-text content yet).
ESLint is pinned to 9 because the plugin set is verified there.

## D-002 Fonts

Vazirmatn (variable, `--font-vazir`) for text and IBM Plex Mono (400/500, `--font-plex`) for SKUs, both taken from the design file. Sourced from npm packages and copied to `public/fonts` with their licences; the packages are not dependencies. Vazirmatn is the full variable file (111 KB); subsetting to Persian + Latin + ZWNJ is a performance task for branch 5.

## D-003 Session proxy (confirmed by the owner)

The backend sets httpOnly cookies itself. The Next.js server is the only client of the API: it forwards the `access_token` cookie and an `x-csrf-token` (fetched per request), and re-sets cookies the backend issues on the site origin with `Path=/` and `Secure` in production. The refresh cookie therefore reaches the proxy on every request (httpOnly, SameSite=Lax); this is the cost of not exposing the API origin to browsers. Tokens never touch client JavaScript.

## D-004 API origin and prefix

`API_BASE_URL` is an origin; `/api/v1` is the constant `API_PREFIX`. Health endpoints are unprefixed on the backend (verified), hence `unprefixed: true`.

## D-005 Live first, mock for gaps

The backend already implements catalog, auth, orders, payments, promotions and reviews, so the front end calls it from branch 1 (`API_MODE=live`). The mock covers endpoints the backend lacks (`pendingBackend: true`) and offline work. The mock module is dynamically imported only when `NODE_ENV !== "production"`.

## D-006 Caching and request ids

Public reads are cached with tags and a revalidate time. Reading `headers()` or `cookies()` opts a page out of static rendering, so `server-client` reads the request id only for personalized or mutating calls. Verified: `/` is statically rendered with 5-minute revalidation.

## D-007 CSP

Public pages ship `Content-Security-Policy-Report-Only` with `script-src 'self' 'unsafe-inline'`. Moving to nonces would make pages dynamic and defeat caching; revisit in branch 5 with a hash-based policy. `frame-ancestors 'none'` and `X-Frame-Options: DENY` are already enforced.

## D-008 Masthead resilience

If `/categories` fails, the masthead renders without category links (a plain "all categories" link remains) and logs a warning, so an API outage cannot take the whole shell down. A page prerendered during an outage is corrected at the next revalidation.

## D-009 Pagination

The backend uses cursors for public lists; the design shows numbered pages. The front end will implement "next page" links (cursor in the URL) unless the owner asks the backend for page numbers.

## D-010 Disclosure navigation without JavaScript

The category panel stays in the DOM (`hidden`) and a plain link to `/categories` is always visible, so categories remain reachable without JS.

## D-011 Design tokens

Taken from the design file: paper `#F6F2E7`, surface `#FFFDF8`, tint `#EAE0CB`, ink `#0B1B3A`, navy `#1E3A5F`, slate `#3A5A80`, gold `#C9A227`, plus status colours. Radii 6 px (controls) and 8 px (cards); shadow only on popovers. All text pairs checked for WCAG AA (lowest text pair 5.42:1; input border 3.66:1 meets the 3:1 UI threshold).

## D-012 Contract adjustments from Tadai

Roles, login (mobile OTP), pagination (cursor), error shape (no field details), envelope, money (toman) and the domain rail, Quill and post types are replaced with Dayako equivalents or removed. Engineering rules (boundaries, i18n, logging, safe actions, SEO helpers) are unchanged.

## D-013 One same-origin read from the browser: search suggestions

Contract 9.1 allows only upload and error-beacon network calls from the browser. Suggestions as you type need a read, so `SearchBox` calls `GET /api/search/suggest?q=` on **our own origin**. The route handler validates the query (2-60 chars), rate-limits per IP, proxies the backend and sets `Cache-Control: public, max-age=60`. The backend URL stays server-only. Without JavaScript the box is a plain GET form to `/search`.

## D-014 Cursor pagination everywhere (owner decision)

- Public lists use the backend's `{ items, nextCursor }` and a `?cursor=` URL parameter; `CursorPage<T>` is the only list shape pages see (`src/lib/api/pagination.ts`).
- Endpoints that are page-based on the backend (product reviews, admin lists) are wrapped by `cursorToPage` / `pageToCursor` (cursor `p2` = page 2), so URLs and components never expose page numbers. Used from branch 3 (reviews) and branch 4 (admin).
- UX: "next page" link plus "back to the start of the list"; the browser's Back button goes to the previous page. There are no totals, so the design's result counts and facet counts are omitted.
- SEO: cursor and filter pages are `noindex, follow` with the canonical set to the base list; the sitemap follows `nextCursor` until it ends.
- A stale or tampered cursor (`INVALID_CURSOR`) redirects to the same list without the cursor, keeping other filters. Because pages stream behind `loading.tsx`, the browser follows a redirect marker in a 200 response rather than a 307 status.

## D-015 Builds need a reachable API

Pages such as `/brands` and `/categories` are prerendered at build time from real data. A build with the API down fails loudly instead of shipping empty pages. CI builds against a staging or ephemeral backend. Secondary sections (landing lists, related products, masthead categories) fall back to empty with a warning log.

## D-016 Landing: stacked featured sections instead of tabs

The design shows tabs for best sellers, popular and newest. Server-rendered stacked sections ("best sellers", "newest") need no JavaScript, are crawlable and each has its own "see all" link (`?label=best_seller`, `?sort=newest`). Tabs can be added later as a client island if wanted.

## D-017 Vehicle picker and Jalali years

`VehiclePicker` is a small client island. The server fetches brands and their models (cached) and passes them as props, so the browser never calls the API. Years are Jalali (backend range 1300-1500) from the model's `yearFrom` to `yearTo` or the current Jalali year. Search and list endpoints need `vehicleModelId` and `year` together; the front end sends both or neither.

## D-018 Session handling

Tokens stay in httpOnly cookies set by the Next server (D-003). `src/proxy.ts` refreshes the access token for protected prefixes (rotating refresh token) and redirects to `/login?next=` when there is no session; `requireSession` is the authoritative check on each protected page and action. The header account icon links to `/account`, which redirects to login when needed. Zustand is still deferred: nothing on the client needs a session mirror yet (the cart badge in branch 3 may be the first use).

## D-019 Product structured data

Prices are integer toman; schema.org needs an ISO currency, so `Product.offers` uses `IRR` with `price = toman x 10`. Availability follows `inStock`.

## D-020 Filter URLs are canonicalised

A GET filter form submits empty fields. List pages redirect `?category=&minPrice=` to the clean URL (cursor kept) before loading data, so shared links and canonicals stay tidy. Invalid parameter values are dropped, never an error page.

## D-021 Client island additions to the allow-list

`NavMenu`, `SearchBox`, `VehiclePicker`, `LoginForm`, `LogoutButton`, `SubmitButton`, `ClientErrorReporter`.
