# 13 — Technical Debt Register

| ID | Category | Description | Status |
| :--- | :--- | :--- | :--- |
| `TD-01` | TypeScript | Fixed all `tsc` errors in `packages/services` and Next.js 15 async route `params` / `Suspense` boundaries; `npm run build` passes (`11/11`). | **RESOLVED** |
| `TD-02` | Security | Added `middleware.ts` RBAC + JWT auth gating in both apps, HttpOnly cookie issuance on `/api/admin/auth`, production secret fail-fast in `@nexus/config`, `crypto.randomInt` OTPs, and rate limiting via `@nexus/cache`. | **RESOLVED** |
| `TD-03` | Testing | Fixed `virtual-try-on.test.ts` and seeded 20,500 products; all `18/18` Vitest suites (`195/195` tests) pass. E2E Playwright CI remains pending. | **RESOLVED (Unit)** |
| `TD-04` | Tooling | Installed `eslint` & `eslint-config-next`, configured `.eslintrc.json`, and fixed hook/variable lint errors; `npm run lint` passes (`2/2`). | **RESOLVED** |
| `TD-05` | Storage | Move `VirtualTryOn` base64 outputs from MongoDB documents to S3/CloudFront object storage. | **OPEN** |
| `TD-06` | SEO | Added `apps/storefront/app/sitemap.ts` and `robots.ts`; Product JSON-LD structured data on PDP remains open. | **PARTIAL** |
| `TD-07` | UI Consistency | Migrate remaining admin tables (`/inventory`, `/warehouses`, `/coupons`) to `SmartGrid`. | **OPEN** |
