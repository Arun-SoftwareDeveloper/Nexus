# NEXUS — Enterprise Cloud-Native E-Commerce Platform

> **An open-source, production-engineered full-stack e-commerce platform built with Next.js 15, TypeScript, MongoDB, Redis, Docker, Kubernetes, and GitHub Actions CI/CD — solving real distributed-systems, security, and scale challenges at \$0 infrastructure cost.**

---

## 1. Executive Snapshot (Why NEXUS Stands Out)

| Engineering Dimension | Verified Implementation |
|---|---|
| **Scale & Performance** | **20,500+ unique SKUs** indexed in MongoDB with `$facet` server-side pagination, multi-attribute filtering, and L1/Redis caching |
| **Distributed Reliability** | **Idempotent Checkout** (`Idempotency-Key`), **Atomic Conditional Inventory** (prevents race-condition overselling), **Webhook Deduplication**, and **Transactional Outbox + DLQ** |
| **Security Architecture** | Node-runtime `middleware.ts` RBAC + JWT enforcement, HttpOnly cookies, fail-fast production secrets (`@nexus/config`), sliding-window rate limiting, and `crypto.randomInt()` OTPs |
| **Quality & Testing** | **19/19 Vitest suites (200/200 tests passing)** including concurrency & failure simulations, **0 ESLint errors**, and **11/11 Turborepo packages** building cleanly |
| **Cloud-Native DevOps** | Multi-stage non-root Dockerfiles, `docker-compose.yml` (with optional MinIO S3 & Mailpit), Kubernetes manifests (`HPA`, `PDB`, `Ingress`), and GitHub Actions CI/CD (GHCR + AWS ECS OIDC) |

---

## 2. System Architecture

```mermaid
flowchart LR
  User["Shopper / Admin Browser"] --> Ingress["Ingress / CloudFront + TLS"]
  Ingress --> SF["Customer Storefront (Next.js 15)"]
  Ingress --> AD["Admin Console (Next.js 15)"]
  SF --> Redis["Redis / ElastiCache (Cache + Rate Limiter)"]
  AD --> Redis
  SF --> DB["MongoDB (Catalog + Orders + Idempotency + Outbox)"]
  AD --> DB
  DB -->|"Outbox Dispatcher"| Async["SQS / EventBridge / Workers + DLQ"]
  SF --> Media["MinIO / S3 Media Storage"]
```

---

## 3. Hard Engineering Problems Solved (System Design Highlights)

1. **Duplicate Order Prevention on Double-Click / Network Retries:**
   - `POST /api/checkout` enforces an `Idempotency-Key` backed by a unique `{ scope, key }` index and TTL expiration in `idempotency_keys`. Retrying returns the exact existing order without charging or creating duplicates.
2. **Concurrent Last-Unit Inventory Race Condition:**
   - `CheckoutService.initiateOrder` executes atomic conditional updates (`variants.stock >= quantity` with `$inc`) and compensating rollbacks if any cart item fails — guaranteeing stock never goes negative under parallel requests.
3. **At-Least-Once Webhook & Queue Deduplication:**
   - Razorpay webhooks verify HMAC-SHA256 signatures with `crypto.timingSafeEqual` and deduplicate via `IdempotencyKeyModel` (`scope: 'razorpay_webhook'`).
   - `OutboxDispatcherService` persists domain events in `outbox_events`, processes them idempotently (`scope: 'sqs_consumer'`), retries with exponential backoff, and routes exhausted failures to `DEAD_LETTER`.
4. **Zero-Cost Cloud Portability:**
   - Runs locally for **\$0** using Docker Compose (MongoDB, Redis, optional **MinIO** S3-compatible storage, and **Mailpit** SMTP inbox), with ready-to-deploy Kubernetes manifests (`k8s/`) and AWS OIDC/ECR pipelines (`.github/workflows/deploy-aws-ecs.yml`).

---

## 4. Product Capabilities

### Customer Storefront (`apps/storefront`)
- **Discovery & Search:** 20,500+ SKU catalog, category/brand/price/rating facets, SEO `robots.ts` & dynamic `sitemap.ts`.
- **AI Virtual Try-On Studio (`/try-on`):** Multi-pose garment preview, before/after slider, quota & privacy retention governance.
- **Cart, Coupons & Checkout (`/cart`, `/checkout`):** Persistent MongoDB bag, promo codes (`SAVE10`, `FIRST100`, `FESTIVE25`), PIN-code serviceability, ₹5,000 COD cap, and Razorpay integration.
- **Self-Service & AI Concierge (`/account`, `/orders/track`, `/help`):** Order tracking, address book, wishlist, and AI customer support.

### Admin Operations Console (`apps/admin`)
- **Operations & Executive Dashboards (`/`, `/ceo-dashboard`):** Real-time GMV, AOV, Revenue Trajectory SVG chart, Fulfillment Pipeline, and Live Order Queue (`SmartGrid` with width-based dynamic truncation).
- **Recruiter & Live Demo Notification Trigger (`/marketing/demo-trigger`):** Dedicated demo sandbox with AI-recommended templates, manual Email & Mobile inputs plus batch comma-separated support (up to 5 mixed recipients), multi-channel dispatch (`EMAIL` from `nexusoperations001@gmail.com`, `SMS`/`WHATSAPP` from `+916381873526`), and live MongoDB Sent History.
- **Logistics, Finance & Governance (`/orders`, `/courier-intelligence`, `/finance`, `/approvals`, `/audit`):** Shiprocket AWB dispatch, carrier SLA intelligence, state-wise GST matrix & CSV export, maker-checker approvals, collapsible icon-rail sidebar, and immutable SOC-2 audit logs.

---

## 5. Quick Recruiter Demo Walkthrough

1. **Start Local Stack:**
   ```bash
   npm install
   npm run dev
   ```
2. **Test the Storefront (`http://localhost:3002` or `:3000`):**
   - Browse the 20,500+ SKU catalog, test AI Virtual Try-On, add items to bag, and complete checkout.
   - Demo Customer: `customer@demo.com` / `Customer@123`
3. **Test the Admin Console (`http://localhost:3001/auth/login`):**
   - Sign in with **Super Admin** (`superadmin@demo.com` / `SuperAdmin@123`) or **Admin** (`admin@demo.com` / `Admin@123`).
   - Collapse/expand the sidebar icon rail, inspect **Live Order Fulfilment Queue**, and open **Growth & Finance → Live Demo Trigger** (`/marketing/demo-trigger`) to fire an AI-recommended multi-channel demo dispatch.

---

## 6. Documentation Index
- **System & Cloud Architecture:** [01-system-architecture.md](architecture/01-system-architecture.md)
- **Order, Payment & Inventory Lifecycle:** [02-order-payment-inventory-lifecycle.md](architecture/02-order-payment-inventory-lifecycle.md)
- **MongoDB Atlas & Schema Design:** [01-mongodb-atlas-and-schemas.md](database/01-mongodb-atlas-and-schemas.md)
- **\$0 Open-Source & GitHub → Hosting Guide:** [13-zero-cost-opensource-deployment-guide.md](devops/13-zero-cost-opensource-deployment-guide.md)
- **Final CTO Engineering Audit:** [15-final-cto-review.md](audit/15-final-cto-review.md)
