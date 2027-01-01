# Dayako API contract (as consumed by the front end)

Source of truth: the backend repo (`mohamadp91/Dayako-Backend`, read at commit `HEAD` of `main` on 2026-12-30).
Items marked **verified** were exercised against a locally running backend (`SMS_DRIVER=log`, in-memory PGlite).

## 1. Transport

- Base URL: `API_BASE_URL` (origin only) + `/api/v1`. **Health endpoints are outside the prefix**: `GET /health/live`, `GET /health/ready`. (verified)
- Language: send `x-lang: fa`; the backend returns translated `message` text, which the UI shows as is.
- Money: integer **toman**. Dates: Gregorian ISO strings; the UI formats Jalali (`src/lib/format/date.ts`).
- Request id: send/receive `x-request-id` (propagated by `src/proxy.ts`).

## 2. Envelopes (verified)

Success:

```json
{
  "message": "…",
  "code": "CATALOG_CATEGORY_LIST_SUCCESS",
  "timestamp": "…",
  "path": "/api/v1/categories",
  "data": {},
  "meta": {}
}
```

Error (no per-field details; validation errors are **one joined message**):

```json
{
  "message": "قالب slug معتبر نیست, name الزامی است",
  "code": "VALIDATION_ERROR",
  "timestamp": "…",
  "path": "…"
}
```

- Lists are wrapped: `GET /categories` and `GET /brands` return `data: { items: [...] }`.
- **Public lists are cursor-based**: `data: { items, nextCursor }`, query `cursor`, `pageSize` (1–100, default 20).
- **Admin lists are page-based**: `data: { items, total, page, pageSize }`.
- Schemas: `src/schemas/envelope.schema.ts` (`successEnvelope`, `errorEnvelope`, `cursorPage`, `pagedList`).

## 3. Authentication (verified)

Mobile + SMS OTP only (no password, no email).

1. `POST /auth/otp/request` `{ mobile }` → `data: { expiresInSeconds: 120, resendAfterSeconds: 60 }`
2. `POST /auth/otp/verify` `{ mobile, code }` (6 digits) → sets cookies and returns `data: { csrfToken, accessTokenExpiresAt, refreshTokenExpiresAt }`

Cookies set by the backend:

| Cookie          | Path           | Lifetime | Flags                  |
| --------------- | -------------- | -------- | ---------------------- |
| `access_token`  | `/`            | 899 s    | HttpOnly, SameSite=Lax |
| `refresh_token` | `/api/v1/auth` | ~30 days | HttpOnly, SameSite=Lax |

Because the browser never talks to the API (decision D-003), the Next.js server re-sets both cookies on the site origin with `Path=/` (`applyBackendCookies`) and forwards them on each request.

CSRF: every non-GET request on a session (`Authenticated` / `Staff`) needs header `x-csrf-token`, obtained from `GET /auth/csrf` (needs the access cookie). Missing or wrong token → `SESSION_CSRF_INVALID`. (verified) `server-client` fetches it once per request and never exposes it to the browser. Public POSTs (OTP request/verify) need no CSRF token.

Other auth endpoints: `POST /auth/refresh` (refresh cookie), `POST /auth/logout`, `GET /auth/me`.

## 4. Roles

`customer`, `admin`, `support`, `warehouse`, `editor`. `admin` passes every staff check. The UI matrix is `src/config/permissions.ts`, derived from the decorators below; the backend is the final authority.

## 5. Endpoints

Generated from the controllers' `@Controller/@Get/@Post/...` and `@Public/@Authenticated/@Staff/@AdminOnly` decorators. "authenticated" = any logged-in user.

| Method | Path (under `/api/v1`)                        | Access                    |
| ------ | --------------------------------------------- | ------------------------- |
| GET    | `/admin/catalog/brands`                       | staff: editor             |
| POST   | `/admin/catalog/brands`                       | staff: editor             |
| DELETE | `/admin/catalog/brands/:id`                   | staff: editor             |
| PATCH  | `/admin/catalog/brands/:id`                   | staff: editor             |
| POST   | `/admin/catalog/brands/:id/image/attach`      | staff: editor             |
| POST   | `/admin/catalog/brands/:id/image/presign`     | staff: editor             |
| GET    | `/admin/catalog/categories`                   | staff: editor             |
| POST   | `/admin/catalog/categories`                   | staff: editor             |
| DELETE | `/admin/catalog/categories/:id`               | staff: editor             |
| PATCH  | `/admin/catalog/categories/:id`               | staff: editor             |
| POST   | `/admin/catalog/categories/:id/image/attach`  | staff: editor             |
| POST   | `/admin/catalog/categories/:id/image/presign` | staff: editor             |
| GET    | `/admin/catalog/products`                     | staff: editor, warehouse  |
| POST   | `/admin/catalog/products`                     | staff: editor             |
| DELETE | `/admin/catalog/products/:id`                 | staff: editor             |
| GET    | `/admin/catalog/products/:id`                 | staff: editor, warehouse  |
| PATCH  | `/admin/catalog/products/:id`                 | staff: editor             |
| POST   | `/admin/catalog/products/:id/hide`            | staff: editor             |
| DELETE | `/admin/catalog/products/:id/images/:imageId` | staff: editor             |
| POST   | `/admin/catalog/products/:id/images/attach`   | staff: editor             |
| POST   | `/admin/catalog/products/:id/images/presign`  | staff: editor             |
| POST   | `/admin/catalog/products/:id/publish`         | staff: editor             |
| POST   | `/admin/catalog/products/:id/stock`           | staff: editor, warehouse  |
| POST   | `/admin/catalog/products/bulk/label`          | staff: editor             |
| POST   | `/admin/catalog/products/bulk/price`          | admin                     |
| POST   | `/admin/catalog/products/reindex-search`      | admin                     |
| GET    | `/admin/catalog/vehicle-models`               | staff: editor             |
| POST   | `/admin/catalog/vehicle-models`               | staff: editor             |
| DELETE | `/admin/catalog/vehicle-models/:id`           | staff: editor             |
| PATCH  | `/admin/catalog/vehicle-models/:id`           | staff: editor             |
| GET    | `/admin/orders`                               | staff: support, warehouse |
| GET    | `/admin/orders/:id`                           | staff: support, warehouse |
| POST   | `/admin/orders/:id/cancel`                    | staff: support            |
| POST   | `/admin/orders/:id/deliver`                   | staff: warehouse, support |
| POST   | `/admin/orders/:id/ship`                      | staff: warehouse, support |
| GET    | `/admin/payments/commission-report`           | admin                     |
| GET    | `/admin/payments/settlements`                 | admin                     |
| POST   | `/admin/payments/settlements`                 | admin                     |
| GET    | `/admin/payments/settlements/:id`             | admin                     |
| POST   | `/admin/payments/settlements/:id/pay`         | admin                     |
| GET    | `/admin/payments/settlements/preview`         | admin                     |
| GET    | `/admin/payments/transactions`                | staff: support            |
| POST   | `/admin/payments/transactions/:id/refund`     | admin                     |
| GET    | `/admin/promotions/coupons`                   | admin                     |
| POST   | `/admin/promotions/coupons`                   | admin                     |
| DELETE | `/admin/promotions/coupons/:id`               | admin                     |
| GET    | `/admin/promotions/coupons/:id`               | admin                     |
| PATCH  | `/admin/promotions/coupons/:id`               | admin                     |
| GET    | `/admin/promotions/coupons/:id/redemptions`   | admin                     |
| GET    | `/admin/promotions/discounts`                 | admin                     |
| POST   | `/admin/promotions/discounts`                 | admin                     |
| DELETE | `/admin/promotions/discounts/:id`             | admin                     |
| GET    | `/admin/promotions/discounts/:id`             | admin                     |
| PATCH  | `/admin/promotions/discounts/:id`             | admin                     |
| POST   | `/admin/promotions/discounts/:id/cancel`      | admin                     |
| GET    | `/admin/reviews`                              | staff: support            |
| DELETE | `/admin/reviews/:id`                          | admin                     |
| GET    | `/admin/reviews/:id`                          | staff: support            |
| POST   | `/admin/reviews/:id/approve`                  | staff: support            |
| POST   | `/admin/reviews/:id/dismiss-reports`          | staff: support            |
| POST   | `/admin/reviews/:id/reject`                   | staff: support            |
| DELETE | `/admin/reviews/:id/reply`                    | staff: support            |
| POST   | `/admin/reviews/:id/reply`                    | staff: support            |
| GET    | `/admin/shipping/couriers`                    | staff: warehouse, support |
| POST   | `/admin/shipping/couriers`                    | admin                     |
| DELETE | `/admin/shipping/couriers/:id`                | admin                     |
| PATCH  | `/admin/shipping/couriers/:id`                | admin                     |
| POST   | `/admin/staff`                                | admin                     |
| GET    | `/admin/users`                                | admin                     |
| GET    | `/admin/users/:id`                            | admin                     |
| PUT    | `/admin/users/:id/note`                       | admin                     |
| PATCH  | `/admin/users/:id/role`                       | admin                     |
| PATCH  | `/admin/users/:id/status`                     | admin                     |
| GET    | `/auth/csrf`                                  | user                      |
| POST   | `/auth/logout`                                | public                    |
| POST   | `/auth/logout-all`                            | user                      |
| POST   | `/auth/otp/request`                           | public                    |
| POST   | `/auth/otp/verify`                            | public                    |
| POST   | `/auth/refresh`                               | public                    |
| GET    | `/brands`                                     | public                    |
| GET    | `/brands/:id/models`                          | public                    |
| GET    | `/brands/:slug`                               | public                    |
| DELETE | `/cart`                                       | user                      |
| GET    | `/cart`                                       | user                      |
| POST   | `/cart/coupon/preview`                        | user                      |
| POST   | `/cart/items`                                 | user                      |
| DELETE | `/cart/items/:productId`                      | user                      |
| PATCH  | `/cart/items/:productId`                      | user                      |
| GET    | `/categories`                                 | public                    |
| GET    | `/categories/:slug`                           | public                    |
| GET    | `/health/live`                                | public                    |
| GET    | `/health/ready`                               | public                    |
| GET    | `/me`                                         | user                      |
| PATCH  | `/me`                                         | user                      |
| GET    | `/me/addresses`                               | user                      |
| POST   | `/me/addresses`                               | user                      |
| DELETE | `/me/addresses/:id`                           | user                      |
| PATCH  | `/me/addresses/:id`                           | user                      |
| GET    | `/me/favorites`                               | user                      |
| POST   | `/me/favorites`                               | user                      |
| DELETE | `/me/favorites/:productId`                    | user                      |
| GET    | `/me/reviews`                                 | user                      |
| POST   | `/me/reviews`                                 | user                      |
| DELETE | `/me/reviews/:id`                             | user                      |
| PATCH  | `/me/reviews/:id`                             | user                      |
| GET    | `/me/reviews/pending`                         | user                      |
| POST   | `/me/reviews/photos/presign`                  | user                      |
| GET    | `/me/vehicles`                                | user                      |
| POST   | `/me/vehicles`                                | user                      |
| DELETE | `/me/vehicles/:id`                            | user                      |
| PATCH  | `/me/vehicles/:id`                            | user                      |
| GET    | `/orders`                                     | user                      |
| POST   | `/orders`                                     | user                      |
| GET    | `/orders/:id`                                 | user                      |
| POST   | `/orders/:id/cancel`                          | user                      |
| POST   | `/orders/:id/pay`                             | user                      |
| GET    | `/payments/callback`                          | public                    |
| GET    | `/products`                                   | public                    |
| GET    | `/products/:slug`                             | public                    |
| GET    | `/products/:slug/related`                     | public                    |
| GET    | `/products/:slug/reviews`                     | public                    |
| GET    | `/promotions/discounts/active`                | public                    |
| DELETE | `/reviews/:id/helpful`                        | user                      |
| POST   | `/reviews/:id/helpful`                        | user                      |
| POST   | `/reviews/:id/report`                         | user                      |
| GET    | `/search`                                     | public                    |
| GET    | `/search/suggest`                             | public                    |

_127 endpoints._

## 6. Screens in the design with no backend endpoint yet

These are built against the mock adapter (`pendingBackend: true` in `server-client`, mock only outside production) and must be added to the backend:

| Screen                                                     | Needs                           |
| ---------------------------------------------------------- | ------------------------------- |
| Blog list/detail + blog admin                              | posts CRUD, slug, cover, status |
| Part requests (user form + admin list)                     | create request, list, status    |
| FAQ, shipping, returns, terms, privacy, about, Roshna team | static content or a content API |
| Contact form                                               | message endpoint                |
| Track order (public)                                       | lookup by order code + mobile   |
| Home page content admin                                    | hero/quote/featured settings    |
| Admin dashboard                                            | aggregate counts and sales      |
| Site settings                                              | settings read/write             |
| Product Q&A ("N questions")                                | questions and answers           |
| Shipping quote by city (product page)                      | fee by province/city            |

## 7. Open points for the backend owner

1. Payment callback: `PAYMENTS_CALLBACK_URL` points at the API. The shopper must land on the front end (`/payment/result`); confirm the redirect target.
2. The cart requires login. Decide: guest cart on the client, or login-before-add.
3. Cursor pagination vs the numbered pager shown in the design. The front end will use "next page" links.
4. CORS is irrelevant to this front end (server-to-server), but `FRONTEND_URL` should still be the site origin.

## 8. Shapes verified in branch 2 (live backend)

- `GET /products`, `GET /search`: `data: { items: ProductCard[], nextCursor: string | null }`. Query: `cursor`, `pageSize` (1-100), `category`, `brand`, `minPrice`, `maxPrice`, `inStock`, `discounted`, `label` (`newest|popular|best_seller`), `vehicleModelId` + `year` (together, Jalali year), `sort` (`newest|price_asc|price_desc|popular`; search also `relevance`). Search needs `q` of at least 2 characters.
- Invalid cursor: HTTP 400, code `INVALID_CURSOR`. The front end redirects to the first page.
- `ProductCard`: `id, slug, name, price, compareAtPrice, discountPercent, inStock, imageUrl, categoryId, brandId, labels[]`. There is no SKU, no brand name and no rating on the card.
- `GET /products/:slug`: adds `sku, partNumber, description, isUniversal, category{}, brand{}, images[], specs[], fitments[]`.
- `GET /categories`, `GET /brands`, `GET /brands/:id/models`: `data: { items }`. `GET /categories/:slug` returns the category with `children`.
- `GET /search/suggest?q=` (min 2 chars): `{ products[], categories[], brands[] }`.
- Fastify rejects `content-type: application/json` with an empty body; the client only sets that header when there is a body.
- Page-based on the backend (wrapped by the cursor adapter in the front end): `GET /products/:slug/reviews`, all `/admin/*` lists.
