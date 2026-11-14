# Project NEXUS — Admin & Operations Manual

**Platform:** NEXUS Operations Command Console  
**Admin URL:** [http://localhost:3001](http://localhost:3001)  
**Target Audience:** Warehouse Operators, Catalog Merchandisers, Store Managers, Finance Officers, and SuperAdmins

---

## 1. Authentication & Security Access

### 1.1 SuperAdmin Credentials
- **Access URL:** [http://localhost:3001/auth/login](http://localhost:3001/auth/login)
- **Email:** `admin@nexus-store.com`
- **Password:** `AdminPassword2026!`
- **Role:** `superadmin`
- **MFA Status:** Pre-activated with TOTP multi-factor verification.
- **Session Duration:** 15-minute access token with automated rotating refresh token up to 7 days, stored in HttpOnly secure cookies.

---

## 2. Executive Operations Dashboard (`/`)

The Operations Dashboard provides real-time multi-channel telemetry:
- **Today's Gross Sales:** Real-time Gross Merchandise Value (GMV) with percentage change against prior day.
- **Fulfillment Queue:** Counter showing orders in `CONFIRMED` and `PACKED` state awaiting shipping manifests.
- **Inventory Alerts:** Immediate counter of SKUs at or below safety reserve thresholds ($\le 5$ units).
- **Razorpay Settlement:** Month-to-date net authorized capture and bank settlement telemetry.
- **Live Health Status:** MongoDB Atlas replica set & Redis cache cluster connection indicators.

---

## 3. Order Processing & Fulfillment Workstation (`/orders`)

Manage customer order lifecycles and courier handshakes.

### 3.1 Order Pipeline Statuses
| Status | Meaning | Action Available |
|---|---|---|
| **`CONFIRMED`** | Customer payment captured or COD approved | Allocate inventory, mark as `PACKED` |
| **`PACKED`** | Warehouse has packaged line items | Click **"Assign AWB"** / **"Ship AWB"** |
| **`SHIPPED`** | Handed over to courier with AWB | Real-time tracking link active |
| **`DELIVERED`** | Customer received parcel | Closed / return window opens |
| **`CANCELLED`** | Order terminated | Automated refund initiated |

### 3.2 Generating Shiprocket AWB Manifests
1. Filter the table by **"Packed"** orders.
2. Locate the target order (e.g., `NX-2026-0089`).
3. Click **"Assign AWB"** (or **"Ship AWB"**).
4. The system communicates with the logistics engine, assigns an automated tracking code (e.g. `SR-8839201`), and transitions the order status to `SHIPPED`.

### 3.3 Printing GST Tax Invoices
1. On any order row, click the **Printer icon**.
2. A formal GST-compliant invoice is generated displaying HSN codes (`6204.32`, `6110.11`), intra/inter-state tax splits, and legal seller GSTIN.

---

## 4. Catalog & Product Management (`/products` & `/products/new`)

### 4.1 Viewing & Managing Catalog
- Filter products by category (*Men's Clothing, Women's Clothing, Accessories, Footwear*).
- Search by SKU code (e.g., `NX-BLZ-001`) or title.
- View real-time active, draft, or archived status.
- Inspect live storefront links with one click.

### 4.2 Adding a New Product
1. Click **"+ Add New Product"** or visit [http://localhost:3001/products/new](http://localhost:3001/products/new).
2. **Product Title:** Enter full commercial title (e.g. `Italian Wool Double-Breasted Trench`).
3. **URL Slug:** Auto-generated from title, or manually editable.
4. **Master SKU:** e.g., `NX-TRN-001`.
5. **Category:** Select target collection.
6. **Editorial Description:** Detailed product story and fabric specifications.
7. **Pricing & GST:**
   - Base Price (₹)
   - Discount Price (₹, optional)
   - GST Bracket: 5% (Essentials $< ₹1,000$), 12% (Standard Fashion), 18% (Leather/Luxury), 28% (Special).
8. **Primary Image URL:** Provide a high-resolution CDN/Unsplash image link.
9. **Stock Allocation:** Set initial warehouse stock count.
10. Click **"Publish to Catalog"**. The product is immediately indexed in MongoDB Atlas and available on the customer storefront.

---

## 5. Inventory & Safety Reserves (`/inventory`)

- **Healthy Stock:** Items above safety threshold.
- **Low Stock Warnings:** Items with $\le 5$ units in warehouse.
- **Stockouts:** Items with 0 units remaining.
- **Manual Stock Adjustments:**
  - Click `+` or `-` buttons to adjust inventory on the fly.
  - Changes immediately update Redis inventory locks and Mongoose documents.

---

## 6. Customer Registry & Lifetime Value (`/customers`)

- Review all registered customers with contact information.
- View total order counts and Customer Lifetime Value (LTV).
- **Customer Moderation:** Click **"Suspend"** on any account to immediately revoke JWT tokens and block fraudulent checkout attempts.

---

## 7. Coupons & Promotional Rules (`/coupons`)

- View active promotional rules (`SAVE10`, `FIRST100`, etc.).
- Track redemption usage counters vs max limits.
- **Create Coupon:** Click **"Create Coupon"** to set code, discount type (Percentage or Flat), minimum cart threshold, and discount cap.

---

## 8. GST & Finance Settlement (`/finance`)

- **Turnover Telemetry:** Net taxable turnover, total GST accrued, and Razorpay MDR fees.
- **State-wise Sales & GST Matrix:** GSTR-1 compliant reporting distinguishing Intra-state sales (CGST 6% + SGST 6%) from Inter-state sales (IGST 12%).
- **Export GSTR-1 CSV:** One-click download for monthly tax filing.

---

## 9. Immutable Audit Trail (`/audit`)

- Append-only security log tracking all administrative actions (logins, price edits, AWB assignments, refunds).
- Displays operator email, target resource, IP address, and status.

---

## 10. System Configuration & Rules (`/settings`)

- **Brand Display Name:** Storefront title and metadata.
- **Support Contacts:** Customer concierge email and toll-free helpline.
- **Logistics Matrix:** Free shipping threshold (default ₹999), within-state fee (₹49), inter-state fee (₹99).
- **Risk Controls:** Cash on Delivery (COD) maximum ceiling (₹5,000).
