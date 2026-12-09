# 14 — Master Priority Roadmap

## Priority Sprints
- **Sprint 1 (P0 — Critical Blockers):**
  1. [x] Fix all TypeScript build errors in `@nexus/services` and Next.js apps so `npm run build` passes cleanly (`11/11` packages).
  2. [x] Enforce authentication & RBAC on all `/api/admin/*` routes and add `middleware.ts` in both apps.
  3. [x] Fail fast in `@nexus/config` if production JWT/cookie secrets are missing (`requireProductionSecret()`).
- **Sprint 2 (P1 — Core Functionality & Tests):**
  1. [x] Fix `IdentityCompositeService` synthetic buffer handling & align `virtual-try-on.test.ts` (`18/18` suites, `195/195` tests passing).
  2. [x] Install ESLint and add non-interactive `.eslintrc.json` so `npm run lint` passes (`2/2` apps).
  3. [x] Add rate limiting on `/api/auth/login`, `/api/auth/forgot-password`, `/api/checkout`, `/api/support/inquiries`, and `/api/try-on/generate`.
  4. [x] Seed 20,500 matched products into MongoDB (`nexus_ecommerce`).
  5. [ ] Configure valid Shiprocket API User, Gmail App Password, and Gemini AI Studio (`AIza...`) key in `.env`.
- **Sprint 3 (P2 — UI/UX, Accessibility & SEO):**
  1. [ ] Complete browser visual & responsive verification (`390px`, `768px`, `1280px`, `1920px`).
  2. [x] Add `sitemap.ts` and `robots.ts` (Product JSON-LD remains open).
  3. [x] Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and focus-on-open to `Modal.tsx` (skip-links remain open).
- **Sprint 4 (P2/P3 — Performance & Infrastructure):**
  1. [x] Add `/api/health` endpoints to both apps, Dockerfiles, `docker-compose.yml`, K8s manifests, and GitHub Actions workflows (live Docker/K8s/GHCR execution blocked until Docker Desktop & GitHub remote are active).
  2. [ ] Migrate `VirtualTryOn` images to S3/CloudFront and adopt `next/image` on product cards.
