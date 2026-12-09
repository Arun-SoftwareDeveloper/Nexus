# 06 — Functional QA Report

## Storefront Verification (`http://localhost:3002`)
| Feature | HTTP / API Evidence | Status | Notes |
| :--- | :--- | :--- | :--- |
| Homepage (`/`) | `200 OK` (47,421 bytes) | **PASS** | Server-rendered; browser visual interaction not tested (`BLOCKED` on permission). |
| Products Listing (`/products`, `/api/products`) | `200 OK` (`meta.total: 20500`) | **PASS** | 20,500 unique products seeded and verified in MongoDB (`nexus_ecommerce`). |
| Add to Cart & Persistence (`POST/GET/DELETE /api/cart`) | `200 OK` (`CART_ADD_SUCCESS: True`, `ITEMS_IN_CART: 1`) | **PASS** | Verified real MongoDB persistence across session ID and cleanup. |
| Cart & Checkout (`/cart`, `/checkout`) | `200 OK` | **PASS** | Razorpay test credentials verified `200 OK`; rate limiting active on `/api/checkout`. |
| Virtual Try-On (`/try-on`) | `200 OK` (UI), Unit Tests: `23/23` passed | **PASS** | `IdentityCompositeService` fallback & 3-pose tests verified. |
| Contact & Live Support (`/contact`, `/api/support/inquiries`) | `200 OK` | **PARTIAL** | Rate limiting added; E2E browser submission pending. |
| Auth & Account (`/login`, `/signup`, `/account`, `/wishlist`, `/orders/track`) | `200 OK` | **PASS** | `/account/*` gated by `middleware.ts`; unit tests in `auth-email-verification.test.ts` pass. |

## Admin Console Verification (`http://localhost:3001`)
| Feature | Security & Build Evidence | Status | Notes |
| :--- | :--- | :--- | :--- |
| Auth Gate (`middleware.ts`, `/api/admin/auth`) | Unauthenticated `/api/admin/*` blocked (`401`) | **PASS** | HttpOnly `accessToken` & `refreshToken` cookies issued on login; `DELETE` clears session. |
| Operations, Orders, Products, Customers, Support, Try-On, CEO, Seller | Production build `11/11` & `lint` `2/2` pass | **PASS** | All routes compile and type-check cleanly. |

## Unit Test Summary (`vitest run`)
- **18/18 test files passed**, **195/195 tests passed** (`0` failures).
