# Project NEXUS — System Architecture & Design Specification

**Classification:** Enterprise Engineering Architecture  
**Release Version:** v1.0 Production  
**Target Platform:** Dual Next.js 15 App Router Monorepo (Customer Storefront + Admin Console)

---

## 1. System Overview & Monorepo Architecture

Project NEXUS is designed as a high-throughput, enterprise-grade e-commerce monorepo managed with **Turborepo**. The system decouples client-facing storefront operations from internal administration while sharing unified types, validation rules, database models, caching mechanisms, and authentication utilities.

```mermaid
flowchart TD
    subgraph Client Tier
        SF["Customer Storefront<br/>Next.js 15 App Router<br/>Port 3000"]
        ADM["Admin Operations Console<br/>Next.js 15 App Router<br/>Port 3001"]
    end

    subgraph CDN & Gateway Tier
        CF["CloudFront CDN / ALB"]
        NPM["Next.js Route Handlers<br/>REST API Layer"]
    end

    subgraph Domain & Service Tier
        SVC_AUTH["AuthService"]
        SVC_PROD["ProductService"]
        SVC_CART["CartService"]
        SVC_CHK["CheckoutService"]
        SVC_ORD["OrderService"]
    end

    subgraph Data & Async Tier
        MONGO[("MongoDB Atlas<br/>M10 Replica Set")]
        REDIS[("AWS ElastiCache Redis 7<br/>Cache & Rate Limiting")]
        QUEUE["BullMQ Worker<br/>Order & Email Queues"]
    end

    subgraph External Integrations
        RPAY["Razorpay India<br/>Payment Gateway"]
        SHIP["Shiprocket<br/>Courier Fulfillment"]
        MAIL["Resend API<br/>Transactional Email"]
    end

    SF --> CF --> NPM
    ADM --> CF --> NPM
    NPM --> SVC_AUTH
    NPM --> SVC_PROD
    NPM --> SVC_CART
    NPM --> SVC_CHK
    NPM --> SVC_ORD

    SVC_AUTH --> MONGO
    SVC_AUTH --> REDIS
    SVC_PROD --> MONGO
    SVC_PROD --> REDIS
    SVC_CART --> REDIS
    SVC_CHK --> MONGO
    SVC_CHK --> RPAY
    SVC_CHK --> QUEUE
    SVC_ORD --> MONGO
    SVC_ORD --> SHIP

    QUEUE --> MAIL
```

---

## 2. Frontend Architecture (Storefront & Admin)

- **Framework:** Next.js 15 (App Router with React 18 / React Server Components).
- **Styling & Tokens:** Tailwind CSS with *Refined Minimal* palette (`#1A1A2E`, `#E8C547`, `#FAFAF8`) and dual typography (`Playfair Display` + `Inter`).
- **Storefront App (`apps/storefront`)**:
  - `app/page.tsx`: Hero banner, curated category grids, featured items.
  - `app/products/page.tsx`: High-performance virtualized catalog, debounced faceted search, and infinite scrolling via `IntersectionObserver`.
  - `app/products/[slug]/page.tsx`: PDP with dynamic variant matrix (size/color), real-time price & stock reconciliation, and image zoom.
  - `app/cart/page.tsx`: Persistent cart drawer with sliding coupon validations (`SAVE10`, `FIRST100`) and tiered shipping thresholds.
  - `app/checkout/page.tsx`: Multi-step checkout with address validation, GST tax calculation, and Razorpay modal integration.
  - `app/orders/track/page.tsx`: Public order tracking by order number & phone.
- **Admin App (`apps/admin`)**:
  - `app/page.tsx`: Executive operations dashboard with live KPI counters and health indicators.
  - `app/orders/page.tsx`: Fulfillment workstation with AWB dispatch and GST tax invoice printing.
  - `app/products/page.tsx` & `/products/new`: Multi-variant catalog manager with auto-slug generation.
  - `app/inventory/page.tsx`: Warehouse bin allocation and safety stock alert monitors.
  - `app/customers/page.tsx`: Customer registry with lifetime spend (LTV) telemetry.
  - `app/coupons/page.tsx`: Promo code engine with usage limits and discount caps.
  - `app/finance/page.tsx`: State-wise GST breakdown matrix (GSTR-1 ready).
  - `app/audit/page.tsx`: Immutable security log viewer.
  - `app/settings/page.tsx`: Configuration manager for shipping fees and COD ceilings.

---

## 3. Backend & API Architecture

Rather than maintaining a separate monolithic Express server, Project NEXUS uses **Next.js Route Handlers** (`apps/storefront/app/api` and `apps/admin/app/api`) backed by modular domain packages in `packages/*`:
- `@nexus/types`: Shared TypeScript interfaces and domain contracts.
- `@nexus/validators`: Zod schemas for request validation and sanitization.
- `@nexus/auth-utils`: Password hashing (bcrypt 12 rounds), JWT generation, and refresh rotation.
- `@nexus/db`: Mongoose connection manager, schemas, compound indexes, and seed scripts.
- `@nexus/cache`: Redis cache-aside client and distributed locking for stock reservations.
- `@nexus/services`: Reusable domain services (`AuthService`, `ProductService`, `CartService`, `CheckoutService`).

### Standardized Response Envelope
All API endpoints return a uniform envelope:
```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 10000, "totalPages": 500 }
}
```

---

## 4. Visual Workflows & Sequence Diagrams

### 4.1 Authentication & Session Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Customer as User / Customer
    participant Client as Next.js Storefront
    participant API as /api/auth/login
    participant DB as MongoDB Atlas
    participant Redis as Redis Session Store

    Customer->>Client: Enter Email & Password
    Client->>API: POST /api/auth/login
    API->>DB: Find User by Email
    DB-->>API: User Record with Hash
    API->>API: Verify Password (bcrypt.compare)
    alt Invalid Credentials
        API-->>Client: 401 Unauthorized (INVALID_CREDENTIALS)
        Client-->>Customer: Display Error Alert
    else Valid Credentials
        API->>API: Generate Access Token (15m) & Refresh Token (7d)
        API->>Redis: Store Refresh Token against User ID
        API-->>Client: Set HttpOnly Secure Cookies (nexus_token, nexus_refresh)
        Client-->>Customer: Redirect to /account (Authenticated)
    end
```

---

### 4.2 Razorpay Payment Gateway Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Buyer as Customer
    participant App as Storefront Client
    participant OrderAPI as /api/checkout
    participant RPAY as Razorpay Servers
    participant DB as MongoDB Order Collection
    participant Hook as /api/webhooks/razorpay

    Buyer->>App: Clicks "Pay with Razorpay"
    App->>OrderAPI: POST /api/checkout (Cart & Address Payload)
    OrderAPI->>DB: Check & Lock Inventory
    OrderAPI->>RPAY: Create Order (orders.create with amount in paise)
    RPAY-->>OrderAPI: Return razorpay_order_id
    OrderAPI->>DB: Create Order Document (Status: PENDING)
    OrderAPI-->>App: Return razorpay_order_id & Key ID
    App->>Buyer: Open Razorpay Checkout Modal
    Buyer->>RPAY: Complete UPI / Card / NetBanking Payment
    RPAY-->>App: Payment Success (razorpay_payment_id, signature)
    App->>OrderAPI: POST /api/checkout/verify (Signature Verification)
    OrderAPI->>OrderAPI: Verify HMAC SHA256 Signature
    OrderAPI->>DB: Update Status -> CONFIRMED
    OrderAPI-->>App: Redirect /checkout/success
    RPAY->>Hook: POST /api/webhooks/razorpay (payment.captured)
    Hook->>Hook: Verify Webhook Signature Header
    Hook->>DB: Idempotent Payment Reconciliation
```

---

### 4.3 High-Volume Product Browsing Flow (10,000+ Items)

```mermaid
flowchart LR
    User([User Enters /products]) --> Init[Load Initial 16 Items]
    Init --> CacheCheck{Redis Cache Hit?}
    CacheCheck -- Yes --> RenderGrid[Render Product Grid]
    CacheCheck -- No --> MongoQuery[Indexed MongoDB Query]
    MongoQuery --> StoreCache[Write to Redis 60s TTL]
    StoreCache --> RenderGrid
    RenderGrid --> Scroll[User Scrolls Page]
    Scroll --> Observer[Intersection Observer Sentinel Triggered]
    Observer --> FetchNext[Fetch Next Page: ?page=N&limit=16]
    FetchNext --> RenderGrid
```

---

### 4.4 Multi-Step Checkout Workflow

```mermaid
flowchart TD
    Step1[1. Cart Review] --> ValidCart{Stock Available?}
    ValidCart -- No --> CartWarn[Show Out of Stock Alert]
    ValidCart -- Yes --> Step2[2. Shipping Address Selection]
    Step2 --> CalcTax[Calculate GST 12% & State Tiered Shipping]
    CalcTax --> Step3[3. Payment Method Selection]
    Step3 --> MethodCheck{Payment Type?}
    MethodCheck -- COD --> CodCheck{Total <= ₹5,000?}
    CodCheck -- Yes --> ConfirmCOD[Create Order: PENDING COD]
    CodCheck -- No --> CodFail[Reject: Mandate Razorpay Online]
    MethodCheck -- Razorpay --> Gateway[Launch Razorpay Modal]
    Gateway --> Verify[HMAC SHA256 Verification]
    Verify --> Step4[4. Order Confirmation & AWB Generation]
```

---

### 4.5 Order Lifecycle State Diagram

```mermaid
stateDiagram-v2
    [*] --> PENDING: Customer Initiates Checkout
    PENDING --> CONFIRMED: Payment Captured / COD Approved
    PENDING --> CANCELLED: Payment Failed / Timed Out
    CONFIRMED --> PACKED: Warehouse Bay Packaged
    PACKED --> SHIPPED: Shiprocket AWB Dispatched
    SHIPPED --> DELIVERED: Courier Final Drop
    CONFIRMED --> REFUNDED: Admin Cancellation
    PACKED --> REFUNDED: Out of Stock Reversal
    DELIVERED --> [*]
    CANCELLED --> [*]
    REFUNDED --> [*]
```

---

### 4.6 Admin Operations Workflow

```mermaid
flowchart TD
    Login[Admin MFA Login] --> Dash[Operations Dashboard]
    Dash --> Orders[Orders Workstation]
    Dash --> Products[Catalog & Stock]
    Dash --> Finance[GST & P&L Reports]

    Orders --> FilterPacked[Filter PACKED Orders]
    FilterPacked --> AWB[Click 'Assign AWB']
    AWB --> CourierCall[Shiprocket Dispatch API]
    CourierCall --> Invoice[Generate Tax Invoice PDF]

    Products --> NewProd[Create New SKU]
    NewProd --> AutoSlug[Auto-generate Slug & Variant SKUs]
    AutoSlug --> SaveMongo[Save to Atlas & Bust Cache]

    Finance --> GSTR[Review State CGST / SGST / IGST]
    GSTR --> ExportCSV[Export GSTR-1 CSV]
```

---

### 4.7 Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : has
    USER ||--o{ CART : owns
    CATEGORY ||--o{ PRODUCT : categorizes
    PRODUCT ||--|{ VARIANT : contains
    ORDER ||--|{ ORDER_ITEM : includes
    COUPON ||--o{ ORDER : applies_to
    ADMIN_USER ||--o{ AUDIT_LOG : generates

    USER {
        string _id PK
        string email
        string passwordHash
        string firstName
        string lastName
        string role
        boolean isEmailVerified
    }

    PRODUCT {
        string _id PK
        string title
        string slug UK
        string categoryId FK
        string status
        number basePrice
        number discountPrice
        number averageRating
        string brand
    }

    VARIANT {
        string sku UK
        string size
        string color
        number price
        number stock
        number reservedStock
    }

    ORDER {
        string _id PK
        string orderNumber UK
        string userId FK
        string status
        number totalInPaise
        string paymentMethod
        string paymentStatus
        string awbCode
    }

    COUPON {
        string _id PK
        string code UK
        string discountType
        number discountValue
        number minOrderValue
        number usageLimit
        boolean isActive
    }

    AUDIT_LOG {
        string _id PK
        string adminEmail
        string action
        string resource
        string resourceId
        string ipAddress
        date timestamp
    }
```
