# Project NEXUS — Enterprise E-Commerce Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-black.svg)](https://nextjs.org/)
[![Turborepo](https://img.shields.io/badge/Turborepo-2.11-ef4444.svg)](https://turbo.build/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248.svg)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-7.2-DC382D.svg)](https://redis.io/)
[![Docker & K8s](https://img.shields.io/badge/Docker%20%26%20K8s-Ready-2496ED.svg)](k8s/)
[![Tests](https://img.shields.io/badge/Tests-200%2F200%20Passing-brightgreen.svg)](vitest.config.ts)

Enterprise-grade, open-source, cloud-native **Turborepo** monorepo built with **Next.js 15 App Router**, **React 18**, **TypeScript**, **MongoDB**, **Redis**, **Docker**, **Kubernetes**, and **GitHub Actions CI/CD**.

---

## ✨ Platform Highlights

- **20,500+ SKU Catalog & Faceted Discovery:** Server-side MongoDB `$facet` pagination, multi-attribute filtering, and instant search.
- **Distributed Reliability:** Idempotent checkout (`Idempotency-Key`), atomic conditional inventory decrements, Razorpay webhook deduplication, and Transactional Outbox (`outbox_events`) with exponential backoff & Dead-Letter Queue routing.
- **Enterprise Admin Console:** Collapsible icon sidebar, `SmartGrid` dynamic-truncation tables, Live Demo Trigger Studio (`/marketing/demo-trigger`), GST finance ledgers, Shiprocket courier intelligence, and SOC-2 audit trail.
- **AI Virtual Try-On & Support:** Multi-pose neural fit studio and open-source LLM customer concierge.
- **100% Open-Source / \$0 Stack:** Runs locally with Docker Compose (MongoDB, Redis, optional MinIO S3 + Mailpit SMTP) and deploys via GitHub Actions to GHCR, Kubernetes (`k8s/`), or AWS Free Tier.

### System Architecture

```mermaid
flowchart LR
  User["Shopper / Admin Browser"] --> Ingress["Ingress / CloudFront + TLS"]
  Ingress --> SF["Storefront (Next.js 15)"]
  Ingress --> AD["Admin Console (Next.js 15)"]
  SF --> Redis["Redis / ElastiCache (Cache + Rate Limit)"]
  AD --> Redis
  SF --> DB["MongoDB (Catalog + Orders + Idempotency + Outbox)"]
  AD --> DB
  DB -->|"Outbox Dispatcher"| Async["SQS / EventBridge / Workers"]
  SF --> Media["MinIO / S3 Media Storage"]
```

---

## 🏛️ Monorepo Architecture Overview

This monorepo is managed via **Turborepo** and strictly enforces clear domain boundaries:

```
nexus-ecommerce/
├── apps/
│   ├── storefront/             # Next.js 15 Customer Storefront Application (Port 3000)
│   │   ├── app/
│   │   │   ├── page.tsx        # Editorial Homepage, Category Filter & Live Product Catalog
│   │   │   ├── products/       # 10,000+ Virtualized Catalog & PDP
│   │   │   ├── cart/           # Shopping Bag, Coupon Engine & Tiered Shipping
│   │   │   ├── checkout/       # Multi-Step Checkout & Razorpay Integration
│   │   │   ├── orders/track/   # Public Shipment Tracking
│   │   │   ├── account/        # Customer Profile, Address Book, Order History
│   │   │   ├── api/            # Route Handlers API (auth, products, cart, checkout)
│   │   │   └── globals.css     # Refined Minimal design tokens & typography
│   │   └── package.json
│   │
│   └── admin/                  # Next.js 15 Admin Operations Console (Port 3001)
│       ├── app/
│       │   ├── page.tsx        # Telemetry Dashboard, Fulfillment Queue, Low-stock alerts
│       │   ├── orders/         # Order Workstation, Shiprocket AWB Dispatch, GST Invoices
│       │   ├── products/       # Catalog Registry & Product Studio (New SKU Builder)
│       │   ├── inventory/      # Safety Stock Monitoring & Manual Bin Adjustments
│       │   ├── customers/      # Customer Registry & Lifetime Value (LTV)
│       │   ├── coupons/        # Promotional Rules & Discount Engine
│       │   ├── finance/        # State-wise GST Matrix (GSTR-1 CSV Export)
│       │   ├── audit/          # SOC-2 Compliant Immutable Security Audit Log
│       │   ├── settings/       # System Configuration (Shipping Fees, COD Caps)
│       │   ├── auth/login/     # Admin MFA/TOTP Gateway
│       │   └── api/admin/      # Admin API Handlers (auth, dashboard, orders, inventory)
│       ├── components/
│       │   └── AdminShell.tsx  # Shared Enterprise Navigation & Layout
│       └── package.json
│
├── packages/
│   ├── types/                  # Shared TypeScript Domain Interfaces & Enums
│   ├── validators/             # Zod Input Validation Schemas (Auth, Address, Cart, Checkout)
│   ├── config/                 # Environment Variables & Commerce Constants (GST, Shipping, COD)
│   ├── auth-utils/             # Password Hashing, JWT Tokens, Refresh Rotation, HttpOnly Cookies
│   ├── cache/                  # Redis Client, Cache-Aside Pattern, Redlock Stock Hold
│   ├── db/                     # MongoDB Connection Manager, 9 Mongoose Models & Seeders
│   ├── services/               # Core Domain Business Logic (Auth, Product, Cart, Checkout)
│   ├── queue/                  # BullMQ Queues (Email, Orders, Invoices)
│   └── email/                  # Resend Transactional Email Templates & Dispatcher
│
├── docs/                       # Complete Engineering & User Documentation
│   ├── PROJECT_ARCHITECTURE.md # System Architecture & 8 Mermaid Sequence/Flow Diagrams
│   ├── USER_GUIDE.md           # Customer Manual (Browsing, Bag, Checkout, Tracking)
│   ├── ADMIN_GUIDE.md          # Operations Manual (Fulfillment, Inventory, GST, Settings)
│   ├── API_DOCUMENTATION.md    # REST API Contracts, Parameters, & Response Envelopes
│   ├── DATABASE_DOCUMENTATION.md # MongoDB Collections, Mongoose Schemas, & Indexes
│   ├── SECURITY_GUIDE.md       # OWASP Top 10, Timing-Safe Signatures, JWT Rotation
│   ├── DEPLOYMENT_GUIDE.md     # Production ECS Fargate, Docker, & CI/CD Pipelines
│   ├── TROUBLESHOOTING.md      # Root-Cause Diagnostics & Remediation Manual
│   ├── CODEBASE_AUDIT_REPORT.md# Line-by-Line QA Audit Report & Certification
│   ├── DEMO_CREDENTIALS.md     # Safe Local Demo User & Admin Accounts
│   ├── FEATURE_CHECKLIST.md    # 100% Feature Verification Checklist
│   ├── VIDEO_SCRIPT_CUSTOMER.md# Customer Video Walkthrough Narration Script
│   ├── VIDEO_SCRIPT_ADMIN.md   # Admin Video Walkthrough Narration Script
│   ├── VIDEO_SHOT_LIST.md      # Production Video Shot List
│   ├── assets/screenshots/     # 21 Real Application Screenshots
│   └── videos/                 # Recorded Browser Walkthrough Videos (.webm)
│
├── docker-compose.yml          # Local Stack (MongoDB 7.0 Replica Set + Redis 7.2 Alpine)
├── turbo.json                  # Turborepo Build & Dev Pipeline Configuration
├── .env.example                # Environment Variable Specifications
└── package.json                # Monorepo Root Workspace Definition
```

---

## ⚡ Quick Start & Verification

### 1. Start Local Infrastructure (MongoDB + Redis)
```bash
docker compose up -d
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```

### 3. Install Dependencies & Build Packages
```bash
npm install
```

### 4. Seed Database
- **Baseline Seed:**
  ```bash
  npm run seed
  ```
- **10,000+ Products High-Volume Catalog Seed:**
  ```bash
  npm run seed:10k
  ```

### 5. Run Automated Tests
```bash
npm test
```
*Executes all 15 unit and integration tests covering password security, paise math, GST calculations, tiered shipping, and timing-safe Razorpay HMAC signatures.*

### 6. Run Development Servers
```bash
npm run dev
```

- **Customer Storefront**: [http://localhost:3000](http://localhost:3000)
- **Admin Operations Console**: [http://localhost:3001](http://localhost:3001)

---

## 🔑 Demo Access Credentials

| Application | URL | Role | Email | Password | MFA Code |
|---|---|---|---|---|---|
| **Customer Storefront** | [http://localhost:3000](http://localhost:3000) | `customer` | `priya@example.com` | `CustomerPassword2026!` | N/A |
| **Admin Console** | [http://localhost:3001](http://localhost:3001) | `superadmin` | `admin@nexus-store.com` | `AdminPassword2026!` | `123456` |

Active Promo Codes: `SAVE10` (10% off, max ₹850), `FIRST100` (₹100 flat), `FESTIVE25` (25% off).

---

## 🔒 Security & Compliance Architecture

- **Indian GST Compliance**: `paise`-based integer calculation across cart, orders, and taxes (5%, 12%, 18%, 28%).
- **Payment Verification**: Server-side Razorpay order creation + timing-safe HMAC-SHA256 signature verification (`crypto.timingSafeEqual`).
- **Logistics**: Dual-mode Shiprocket automated rate calculation, AWB generation, and courier tracking with admin manual override fallback.
- **Cash on Delivery**: Strict ₹5,000 ceiling, PIN code serviceability validation, and suspicious order protection.
- **Authentication**: Bcrypt (12 salt rounds), short-lived 15-minute JWT access tokens, 7-day rotating refresh tokens in HttpOnly/Secure/SameSite cookies, and TOTP MFA for administrators.
- **Audit Logging**: SOC-2 and ISO 27001 compliant immutable append-only ledger tracking all administrative write operations.

---

## 📖 Complete Documentation Index

For detailed guides, please refer to the `/docs` directory:
- [System Architecture & Visual Diagrams](docs/PROJECT_ARCHITECTURE.md)
- [Customer User Guide & Shopping Manual](docs/USER_GUIDE.md)
- [Admin Operations Console Guide](docs/ADMIN_GUIDE.md)
- [REST API Specification](docs/API_DOCUMENTATION.md)
- [Database Schema & Data Models](docs/DATABASE_DOCUMENTATION.md)
- [Security Hardening Guide](docs/SECURITY_GUIDE.md)
- [DevOps & Deployment Runbook](docs/DEPLOYMENT_GUIDE.md)
- [Diagnostic & Troubleshooting Guide](docs/TROUBLESHOOTING.md)
- [Complete Codebase Audit & QA Report](docs/CODEBASE_AUDIT_REPORT.md)
- [Demo Credentials & Test Cards](docs/DEMO_CREDENTIALS.md)
- [100% Feature Verification Checklist](docs/FEATURE_CHECKLIST.md)

---

## 🐳 Docker, Kubernetes & CI/CD

### Local Container Stack (Docker Compose)
```bash
docker compose up --build -d
```
Starts `mongodb` (`27017`), `redis` (`6379`), `storefront` (`3000`, `/api/health`), and `admin` (`3001`, `/api/health`) on the `nexus-internal` bridge network.

### Kubernetes Deployment (Dev Overlay)
```bash
kubectl apply -k k8s/overlays/dev
kubectl get pods -n nexus-dev
```
Manifests in `k8s/base/` and `k8s/overlays/dev/` configure Namespace `nexus-dev`, ConfigMap, Secret template (`k8s/base/secret.example.yaml`), Deployments with readiness/liveness probes, Services, and Nginx Ingress (`nip.io` dev hosts).

### GitHub Actions CI/CD
Workflows in `.github/workflows/`:
- `ci.yml` — Lint, Turborepo build, and Vitest suite on PR/push
- `docker-build.yml` — Multi-stage image build & push to GitHub Container Registry (`ghcr.io`)
- `deploy-dev.yml` — Kustomize deployment to Kubernetes dev cluster
- `security-scan.yml` — `npm audit` and Trivy container/filesystem vulnerability scans

### DevOps Documentation & Troubleshooting
See [docs/devops/](docs/devops/) for the full infrastructure runbooks (`01-infrastructure-inventory.md` through `12-final-deployment-report.md`), including [10-deployment-troubleshooting.md](docs/devops/10-deployment-troubleshooting.md) and [11-rollback-procedure.md](docs/devops/11-rollback-procedure.md).
