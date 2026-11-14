# Project NEXUS — REST API Specification

**Base Storefront API:** `http://localhost:3000/api`  
**Base Admin API:** `http://localhost:3001/api/admin`  
**Standard Envelope:** `{ "success": true, "data": T, "meta"?: { ... }, "error"?: { "code": string, "message": string } }`

---

## 1. Authentication Endpoints (`/api/auth`)

### 1.1 Customer Registration
- **Method:** `POST /api/auth/register`
- **Auth Required:** None (Public)
- **Request Body:**
  ```json
  {
    "email": "customer@example.com",
    "password": "CustomerPassword2026!",
    "firstName": "Priya",
    "lastName": "Sharma",
    "phone": "9876543210"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "6735a123f456",
      "email": "customer@example.com",
      "firstName": "Priya",
      "lastName": "Sharma",
      "role": "customer"
    }
  }
  ```

### 1.2 Customer Login
- **Method:** `POST /api/auth/login`
- **Auth Required:** None
- **Request Body:**
  ```json
  {
    "email": "priya@example.com",
    "password": "CustomerPassword2026!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": "6735a123f456",
        "email": "priya@example.com",
        "role": "customer"
      }
    }
  }
  ```
- **Headers:** Sets `Set-Cookie: nexus_token=...; HttpOnly; SameSite=Lax; Path=/`

### 1.3 Customer Logout
- **Method:** `POST /api/auth/logout`
- **Auth Required:** Valid session
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": { "message": "Successfully logged out." }
  }
  ```

---

## 2. Product Catalog Endpoints (`/api/products`)

### 2.1 Faceted Catalog Query
- **Method:** `GET /api/products`
- **Query Parameters:**
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 16)
  - `q`: Search keyword (debounced)
  - `category`: Category slug (e.g., `mens-clothing`, `womens-clothing`)
  - `sort`: `newest` | `price_asc` | `price_desc` | `rating`
  - `minPrice`: Minimum price in INR
  - `maxPrice`: Maximum price in INR
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "6735b456e789",
        "title": "Double-Breasted Wool-Cashmere Blazer",
        "slug": "double-breasted-wool-cashmere-blazer",
        "basePrice": 8499,
        "discountPrice": 7999,
        "averageRating": 4.9,
        "reviewCount": 42,
        "images": [{ "url": "https://..." }]
      }
    ],
    "meta": {
      "page": 1,
      "limit": 16,
      "total": 10000,
      "totalPages": 625,
      "hasMore": true
    }
  }
  ```

### 2.2 Product Details by Slug
- **Method:** `GET /api/products/:slug`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "6735b456e789",
      "title": "Double-Breasted Wool-Cashmere Blazer",
      "slug": "double-breasted-wool-cashmere-blazer",
      "description": "Engineered for effortless versatility...",
      "variants": [
        {
          "sku": "NX-BLZ-NVY-38",
          "attributeCombination": { "Size": "38", "Color": "Midnight Navy" },
          "price": 849900,
          "compareAtPrice": 1199900,
          "stock": 6
        }
      ]
    }
  }
  ```

---

## 3. Cart & Checkout Endpoints (`/api/cart`, `/api/checkout`)

### 3.1 Retrieve or Update Cart
- **Method:** `GET /api/cart` / `POST /api/cart`
- **Request Body (Add/Update):**
  ```json
  {
    "productId": "6735b456e789",
    "variantId": "NX-BLZ-NVY-40",
    "quantity": 1
  }
  ```
- **Response (200 OK):** Returns computed cart total, discounts, tiered shipping, and tax breakdown.

### 3.2 Initiate Checkout & Razorpay Order Creation
- **Method:** `POST /api/checkout`
- **Request Body:**
  ```json
  {
    "items": [{ "productId": "...", "sku": "...", "quantity": 1 }],
    "shippingAddress": {
      "fullName": "Priya Sharma",
      "addressLine1": "#42, 4th Cross, Indiranagar",
      "city": "Bengaluru",
      "state": "Karnataka",
      "postalCode": "560038",
      "phone": "9876543210"
    },
    "paymentMethod": "razorpay",
    "couponCode": "SAVE10"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "orderNumber": "NX-2026-0090",
      "razorpayOrderId": "order_MpqR18293041",
      "amount": 764910,
      "currency": "INR",
      "keyId": "rzp_test_NEXUS2026"
    }
  }
  ```

### 3.3 Razorpay Payment Verification
- **Method:** `POST /api/checkout/verify`
- **Request Body:**
  ```json
  {
    "orderNumber": "NX-2026-0090",
    "razorpay_order_id": "order_MpqR18293041",
    "razorpay_payment_id": "pay_PQR1829037461",
    "razorpay_signature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": { "verified": true, "status": "CONFIRMED" }
  }
  ```

---

## 4. Admin Management APIs (`/api/admin/*`)

| Endpoint | Method | Role | Description |
|---|---|---|---|
| `/api/admin/dashboard` | `GET` | `admin` | Real-time GMV, order queue, low-stock count |
| `/api/admin/orders` | `GET`, `PATCH` | `admin` | Order registry, status transitions, AWB assignment |
| `/api/admin/products` | `GET`, `POST` | `admin` | Catalog list, multi-variant SKU creation |
| `/api/admin/products/:id` | `GET`, `PUT`, `DELETE` | `admin` | Edit SKU, update stock, archive item |
| `/api/admin/inventory` | `GET`, `POST` | `admin` | Safety threshold monitoring, manual stock adjustments |
| `/api/admin/customers` | `GET`, `PATCH` | `admin` | Customer registry, LTV, account suspension |
| `/api/admin/coupons` | `GET`, `POST` | `admin` | Create and toggle promotional discount codes |
| `/api/admin/finance` | `GET` | `admin` | State-wise GST distribution (CGST/SGST vs IGST) |
| `/api/admin/audit` | `GET` | `superadmin` | Immutable security audit ledger |
| `/api/admin/settings` | `GET`, `POST` | `superadmin` | Store settings, shipping fees, COD ceilings |

---

## 5. Marketing Automation & Customer Engagement APIs (`/api/notifications`, `/api/admin/marketing/*`)

### Storefront APIs:
| Endpoint | Method | Description |
|---|---|---|
| `/api/notifications` | `GET` | Fetch customer notification history and live unread badge count |
| `/api/notifications` | `PATCH` | Mark specific notification or all notifications as read |
| `/api/notifications/preferences` | `GET`, `PUT` | Retrieve or update granular channel consent and quiet hours |
| `/api/notifications/push/subscribe` | `POST`, `DELETE` | Register or deactivate client Web Push endpoint & VAPID keys |
| `/api/notifications/push/public-key` | `GET` | Retrieve server VAPID public key for Service Worker subscription |

### Admin Marketing APIs:
| Endpoint | Method | Description |
|---|---|---|
| `/api/admin/marketing/overview` | `GET` | Consolidated marketing KPI metrics: delivery rates, CTR, conversion rates, and recovered revenue |
| `/api/admin/marketing/campaigns` | `GET`, `POST` | List all campaigns or create a new campaign with audience estimate |
| `/api/admin/marketing/campaigns/:id` | `GET`, `PUT`, `DELETE` | Manage campaign details |
| `/api/admin/marketing/campaigns/:id` | `POST` | Execute campaign broadcast, trigger test-send, pause, resume, or cancel |
| `/api/admin/marketing/workflows` | `GET`, `POST` | List and update visual DAG automation workflows |
| `/api/admin/marketing/segments` | `GET`, `POST` | Manage customer cohorts with AND/OR filter criteria |
| `/api/admin/marketing/abandoned-carts` | `GET`, `POST` | Monitor inactive carts and trigger manual recovery stage advancement |
| `/api/admin/marketing/providers` | `GET`, `POST` | Configure communication gateways and toggle simulation sandbox mode |
| `/api/admin/marketing/logs` | `GET` | Query message delivery receipts, status codes, and carrier telemetry |

