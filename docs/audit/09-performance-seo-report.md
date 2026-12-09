# 09 — Performance & SEO Audit

## Performance Findings
- **Server-Side Pagination & Caching:** `/api/products` uses MongoDB `$facet` + `Cache-Control: public, s-maxage=30, stale-while-revalidate=120` and L1 memory cache.
- **Image Optimization:** `apps/storefront/next.config.mjs` enables AVIF/WebP formats, `minimumCacheTTL: 86400`, and `compress: true`.
- **Bottleneck (`PERF-01`, P2):** Redis (`6379`) is offline locally, so cache & rate-limit fall back to process-local memory until Docker/Redis starts.
- **Bottleneck (`PERF-02`, P2):** Product cards still use standard `<img>` tags instead of `next/image` (open optimization).
- **Core Web Vitals (LCP, INP, CLS, TTFB):** **NOT TESTED** in headless Lighthouse/browser due to browser permission timeout.

## SEO Findings
| Check | Status | Notes |
| :--- | :--- | :--- |
| `robots.ts` | **PASS** | Added `apps/storefront/app/robots.ts` allowing `/` and disallowing `/api/`, `/account/`, `/checkout/`, `/auth/`. |
| `sitemap.ts` | **PASS** | Added `apps/storefront/app/sitemap.ts` generating static routes + up to 5,000 active product URLs from `ProductModel`. |
| Metadata (`layout.tsx`) | **PASS** | Root title & description configured. |
| Structured Data (JSON-LD) | **OPEN** | Product Schema (`Product`, `Offer`, `AggregateRating`) on PDP remains a future enhancement. |
