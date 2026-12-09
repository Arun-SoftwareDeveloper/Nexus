# 01 — Project Inventory

## Monorepo Overview
- **Repository:** `nexus-ecommerce` (npm workspaces + Turborepo)
- **Node Engine:** `>=20.0.0` (verified host: `C:\nvm4w\nodejs\node.exe`, `npm@10.8.2`)
- **Primary Stack:** Next.js 15 (`App Router`), React 18, TypeScript 5.6, Tailwind CSS 3.4, Mongoose 8.8 (MongoDB), ioredis (Redis with L1 in-memory fallback), Vitest 2.1, Playwright 1.49.

## Applications (`apps/`)
| App | Path | Dev Port | Purpose |
| :--- | :--- | :--- | :--- |
| **@nexus/storefront** | `apps/storefront` | `3000` | Customer e-commerce storefront (catalogue, PDP, cart, checkout, AI Try-On, account, support) |
| **@nexus/admin** | `apps/admin` | `3001` | Enterprise Operations & Governance Console (orders, inventory, customers, CEO analytics, seller central, customer service) |

## Shared Packages (`packages/`)
| Package | Path | Responsibility |
| :--- | :--- | :--- |
| `@nexus/config` | `packages/config` | Centralized env configuration & business defaults |
| `@nexus/types` | `packages/types` | Shared TypeScript interfaces & enums |
| `@nexus/validators` | `packages/validators` | Zod request validation schemas |
| `@nexus/auth-utils` | `packages/auth-utils` | bcryptjs hashing, JWT access/refresh tokens, cookie helpers |
| `@nexus/cache` | `packages/cache` | Redis client + L1 in-memory TTL cache |
| `@nexus/db` | `packages/db` | Mongoose schemas, indexes, connection pooling, seed scripts |
| `@nexus/email` | `packages/email` | Email templates/helpers |
| `@nexus/queue` | `packages/queue` | Queue abstractions |
| `@nexus/services` | `packages/services` | Core business services (Auth, Product, Cart, Checkout, Analytics, Try-On, Couriers, Email, Support LLM) |

## Infrastructure & Testing
- **Docker:** `docker-compose.yml` (MongoDB 7.0 `rs0` + Redis 7.2), `infrastructure/docker/docker-compose.prod.yml`, `apps/storefront/Dockerfile`, `apps/admin/Dockerfile`.
- **CI/CD:** `.github/workflows/ci.yml`, `.github/workflows/deploy-aws.yml`.
- **Test Suites:** `tests/unit/` (18 Vitest suites), `playwright` E2E config.
