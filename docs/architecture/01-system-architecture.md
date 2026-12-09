# 01 — Nexus Cloud-Native System Architecture (Phase 1 Audit & Design)

## 1. Current Repository Baseline (Phase 1 Audit)

| Domain | Current State in Repo | Gaps Identified for Cloud-Native Production |
|---|---|---|
| **Frontend (`apps/storefront`, `apps/admin`)** | Next.js 15 App Router, React 18, TypeScript, Tailwind CSS, `SmartGrid`, `Modal` ARIA | Standard `<img>` tags on cards; S3/CloudFront media pipeline needed |
| **Backend & Services (`packages/services`)** | Modular monolith via Route Handlers + `@nexus/services` | No `idempotencyKey` in `CheckoutService.initiateOrder`; no atomic conditional stock check; no Transactional Outbox |
| **Database (`packages/db`)** | 80+ Mongoose models, connection pooling (`maxPoolSize: 20`) | Missing `idempotency_keys` (TTL) & `outbox_events` collections; `VirtualTryOn` stores base64 in MongoDB |
| **Caching (`packages/cache`)** | `ioredis` + L1 memory fallback + `checkRateLimit()` | Needs cache stampede protection & ElastiCache TLS config for AWS |
| **Async / Queues (`packages/queue`)** | BullMQ stub (`emailQueue`, `orderQueue`, `invoiceQueue`) | No workers, no DLQ, no SQS/SNS/EventBridge adapter |
| **Security** | Edge/Node `middleware.ts`, JWT + HttpOnly cookies, `requireProductionSecret()`, `crypto.randomInt` OTP | Needs AWS Secrets Manager adapter, OIDC GitHub->AWS auth, S3 presigned URLs |
| **Containers & K8s** | Multi-stage Dockerfiles, `docker-compose.yml`, `k8s/base/` & `k8s/overlays/dev/` | Needs HPA, `PodDisruptionBudget`, `NetworkPolicy`, `startupProbe`, and live Docker/K8s verification |
| **CI/CD** | `.github/workflows/ci.yml`, `docker-build.yml`, `deploy-dev.yml`, `security-scan.yml` | Needs AWS OIDC + ECR push + staging/prod environment promotion & rollback |

---

## 2. High-Level Architecture (HLD)

```mermaid
flowchart LR
  User["Shopper / Admin Browser"] --> R53["Route 53 + ACM TLS"]
  R53 --> CF["CloudFront CDN"]
  CF --> S3["Amazon S3 (Private Media + Invoices)"]
  R53 --> ALB["Application Load Balancer + WAF"]
  ALB --> SF["Storefront (Next.js 15)"]
  ALB --> AD["Admin Console (Next.js 15)"]
  SF --> Redis["Redis / ElastiCache"]
  AD --> Redis
  SF --> Atlas["MongoDB Atlas (Primary + Outbox + Idempotency)"]
  AD --> Atlas
  Atlas -->|"Outbox Dispatcher"| EB["EventBridge / SNS"]
  EB --> SQS["SQS Queues + DLQ"]
  SQS --> Workers["Idempotent Consumers (Email, Invoice, Inventory, Analytics)"]
```

---

## 3. Architectural Decisions & Mentor Notes

### Decision 1: Modular Monolith First (Not Premature Microservices)
- **What it is:** All domain modules (`cart`, `checkout`, `product`, `courier`, `try-on`) live in `@nexus/services` inside one deployable Next.js storefront + one admin console, with strict module boundaries.
- **Why Nexus needs it:** Splitting into 10 microservices now adds network hops, distributed transactions, and 10x operational overhead without traffic justifying separate scaling.
- **When to split later:** Extract heavy/bursty workloads (e.g., AI Virtual Try-On GPU inference, PDF Invoice Worker) into standalone ECS/Lambda workers consuming SQS queues.

### Decision 2: Synchronous vs Asynchronous Communication
- **Synchronous (HTTP/DB):** Browse catalog, Add to Cart, Validate Inventory & Price, Create Order + Razorpay Order. Customer needs immediate feedback.
- **Asynchronous (Outbox -> EventBridge/SNS -> SQS):** Confirmation emails, GST PDF invoice generation, Shiprocket AWB dispatch, analytics snapshots. Never block checkout HTTP response on slow third-party APIs.

### Decision 3: Strong Consistency vs Eventual Consistency
- **Strong Consistency (MongoDB Atomic / Transactions):** Order creation, `idempotency_keys` insert, and inventory stock decrement (`stock >= qty`). Prevents overselling and double orders.
- **Eventual Consistency (SQS + Redis Cache):** Product search cache, analytics dashboards, email delivery. Temporary staleness (seconds) is acceptable and improves throughput.
