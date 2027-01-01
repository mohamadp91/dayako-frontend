# Dayako web

Next.js (App Router) front end for Dayako, a Persian spare-parts marketplace. Rules: `docs/decisions.md`, API: `docs/api-contract.md`, texts: `docs/text-editing-guide.md`.

```bash
nvm use && npm ci
cp .env.example .env.local   # API_BASE_URL points at the Dayako backend (origin only)
npm run dev
```

Pre-merge gate: `npm run lint && npm run typecheck && npm run i18n:check && npm run build`. No tests by decision.

Backend for local work: clone `Dayako-Backend`, put its config in `env/development/.env` (see its `.env.example`), set `PORT=3001`, `npm run start:dev`. With `SMS_DRIVER=log` the OTP code is printed in the backend log; `ADMIN_BOOTSTRAP_MOBILE` creates the first admin.

Branches: `infra/frontend-foundation` (this) → `feat/auth-and-storefront` → `feat/cart-checkout-account` → `feat/admin-core` → `feat/content-and-hardening`.
