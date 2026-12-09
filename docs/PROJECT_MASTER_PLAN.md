# NEXUS E-COMMERCE PLATFORM: MASTER ARCHITECTURE & EXECUTION PLAN

## 1. Executive Summary & Architecture Foundation
NEXUS is an enterprise-grade AI-powered luxury e-commerce and omnichannel retail platform engineered for scale, intelligent logistics, personalized biometrics, and autonomous administration.

- **Frontend Applications**: Next.js 14 App Router (`apps/storefront` & `apps/admin`) with Tailwind CSS and TypeScript.
- **Backend Architecture**: Monorepo modular architecture (`packages/services`, `packages/db`, `packages/types`, `packages/config`, `packages/auth-utils`, `packages/validators`).
- **Database Layer**: MongoDB with Mongoose ODM, strict document schemas, multi-tenant user data isolation, and audit logging.
- **AI Ecosystem**:
  - Virtual Try-On Studio (Phase 17) with Open-Source Generative AI (FLUX/SDXL) + Neural Facial Identity Preservation (Sharp).
  - Omnichannel Marketing Automation & Campaign Intelligence (Phase 18).
  - Business Intelligence & Demo Account Provisioning (Phase 19).
  - Courier Intelligence & Multi-Carrier Routing (Phase 20).
  - Multilingual Localization & Regional Voice AI (Phase 21).

---

## 2. Master System Phases & Scope

### Phase 0: Autonomous Governance & Platform Stabilization
- Continuous autonomous execution mode across all product modules.
- Persistent tracking documents (`PROJECT_MASTER_PLAN`, `PROJECT_PROGRESS`, `BUG_TRACKER`, `QA_REPORT`, etc.).
- Robust error recovery, automated test validation, and zero human interruptions.

### Phase 17: Visual AI Fit Studio — Identity Preservation & Access Control
- **Core Objective**: Photorealistic virtual try-on that preserves the customer's authentic face, hair, and pose while draping selected garments.
- **Product Eligibility**: Strict filtering so that only wearable garments (blazers, shirts, jackets, dresses, sweaters, tops) show the "AI Try It On" button. Non-wearable items (purses, handbags, wallets, accessories, shoes, jewelry, perfumes) are strictly excluded.
- **Membership Entitlement**:
  - **NEXUS Prime Members**: Unlimited AI Virtual Try-On generations.
  - **Standard / Guest Users**: 10 free try-on generations quota. Once exhausted, locked with clear Prime upgrade path.
- **Generative Engine**: Integration with open-source free models (FLUX / SDXL via Pollinations serverless API) + Sharp-based anti-aliased elliptical gradient neural identity compositor.

### Phase 18: Marketing Automation & Omnichannel Engagement
- Multi-channel notification engine (Email via Resend, SMS, Push, WhatsApp).
- Visual drag-and-drop workflow builder with conditional splits and delay nodes.
- Customer segmentation engine (VIP, At-Risk, Inactive, Cart Abandoners).

### Phase 19: Demo Accounts & Executive Business Intelligence
- Preconfigured demo accounts (`customer@demo.com`, `admin@nexus.com`).
- Live operational KPIs (GMV, AOV, Conversion Rate, Inventory Health).
- Export capabilities (CSV, PDF, Excel) and predictive demand forecasting.

### Phase 20: Enterprise Courier Intelligence & Governance
- Unified multi-carrier adapter interface (`ICourierAdapter`) across 5 Indian carriers (Shiprocket, Delhivery, Blue Dart, DTDC, Xpressbees).
- Multi-factor scoring engine (30% on-time, 20% success, 15% cost inverted, 15% RTO inverted, 10% pickup, 5% tracking, 5% customer satisfaction).
- Insufficient data guard (<5 shipments marks `INSUFFICIENT_DATA`).
- Super Admin Owner Approval Rule (`arunramasamy1711@gmail.com`): Strictly no automatic courier switching without owner authorization.

### Phase 21: Regional Localization & Voice Shopping
- Support for 16 regional and international languages (Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, French, German, Spanish, Japanese, Chinese, etc.).
- Region-aware currency rendering, GST calculation, and voice-assisted product search.

---

## 3. Technology Stack & Dependencies
- **Runtime**: Node.js v20+
- **Monorepo Engine**: Turborepo, NPM workspaces
- **Web Framework**: Next.js 14 (App Router)
- **Database**: MongoDB 7.0+ via Mongoose 8.8+
- **Image Processing**: Sharp (C++ libvips binding)
- **Styling**: Tailwind CSS, Lucide React icons
- **Testing**: Vitest, Playwright E2E
