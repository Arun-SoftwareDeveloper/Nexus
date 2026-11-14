# Project NEXUS — Admin & Operations Console Video Walkthrough Script

**Video Title:** Project NEXUS: Enterprise Operations & Fulfillment Command Console  
**Target Duration:** 08:45 minutes  
**Format:** 1080p 60fps Screencast + Operational Narration  
**Recorded Media Asset:** `docs/videos/admin-walkthrough.webm`

---

## Chapter Breakdown & Narration Script

### [00:00 – 00:45] Admin Gateway & MFA Authentication
- **Visual:** Navigate to `http://localhost:3001/auth/login`. Enter `admin@nexus-store.com` and `AdminPassword2026!`. Proceed to Step 2: enter 6-digit TOTP code (`123456`). Unlocks the operations workstation.
- **Narrator (VO):**
  > *"Welcome to the NEXUS Operations Command Console. Designed for high-volume enterprise e-commerce, the admin application enforces strict role-based authorization with two-factor authentication. After credential verification, operators provide a 6-digit TOTP token to gain secure access to catalog, fulfillment, and financial reporting modules."*

---

### [00:45 – 01:45] Executive Operations Dashboard (`/`)
- **Visual:** Admin dashboard displays real-time KPI metric cards: Today's Gross Sales (₹2,84,500), Fulfillment Queue (4 Orders), Low-Stock Alerts (3 SKUs), and Razorpay Settlement (₹28,40,900), plus cluster health indicators.
- **Narrator (VO):**
  > *"The executive dashboard gives store operators immediate visibility into daily performance. Key performance indicators track gross sales, pending fulfillment manifests, warehouse stock alerts, and reconciled Razorpay merchant disbursements. The top telemetry bar verifies healthy cluster connections to MongoDB Atlas and Redis."*

---

### [01:45 – 03:00] Live Order Pipeline & Shiprocket AWB Dispatch (`/orders`)
- **Visual:** Navigate to `/orders`. Filter by *Packed*. Find order `NX-2026-0089`. Click **Assign AWB**. A simulated Shiprocket tracking number (`SR-8839201`) is generated instantly. Order status updates to `SHIPPED`. Click printer icon to view invoice.
- **Narrator (VO):**
  > *"Under the Orders & Fulfillment pipeline, operators manage orders through every lifecycle stage. When an order is packed, clicking 'Assign AWB' connects to our logistics integration, provisions a courier tracking manifest, and sends automated dispatch notifications to the customer. Operators can also print GST-compliant tax invoices containing mandatory HSN codes and seller tax identifiers."*

---

### [03:00 – 04:15] Catalog Management & Product Studio (`/products` & `/products/new`)
- **Visual:** Open `/products`. Search for "Blazer". Click **Add New Product**. Fill out title, auto-slug generator, master SKU, GST bracket (12%), pricing, and primary image URL. Click **Publish to Catalog**.
- **Narrator (VO):**
  > *"The catalog manager enables comprehensive merchandising control. Adding a new luxury piece is effortless: titles dynamically generate URL slugs, while pricing, GST brackets, and multi-variant SKUs are defined in one streamlined form. Upon publishing, the product is immediately indexed in MongoDB Atlas and available on the storefront."*

---

### [04:15 – 05:15] Inventory Control & Safety Stock Thresholds (`/inventory`)
- **Visual:** Open `/inventory`. Review SKUs with low stock warnings. Click the `+` button on a blazer SKU to adjust physical safety stock by +5 units. Notice the status transitions from `LOW_STOCK` to `HEALTHY`.
- **Narrator (VO):**
  > *"The inventory workstation tracks warehouse bin locations and safety stock reserves. When an item falls to five units or fewer, the system flags an automated reorder alert. Operators can make manual inventory adjustments directly from the table, updating Mongoose records and Redis reservation locks in real time."*

---

### [05:15 – 06:15] Customer Registry & Fraud Moderation (`/customers`)
- **Visual:** Open `/customers`. Review customer table with Lifetime Spend (LTV), order frequency, and contact details. Demonstrate toggling account suspension on a flagged user.
- **Narrator (VO):**
  > *"Under the customer registry, store managers can analyze customer lifetime value, repeat order rates, and verified contact profiles. For security compliance, operators can suspend suspicious or fraudulent accounts with a single click, instantly invalidating active JWT tokens."*

---

### [06:15 – 07:15] GST & Financial Reporting (`/finance`)
- **Visual:** Open `/finance`. Review gross turnover and state-wise sales matrix: Intra-State Maharashtra (CGST 6% + SGST 6%) vs Inter-State Karnataka/Delhi (IGST 12%). Click **Export GSTR-1 CSV**.
- **Narrator (VO):**
  > *"Project NEXUS simplifies tax compliance with automated GSTR-1 state-wise reporting. The financial engine automatically separates intra-state transactions into CGST and SGST from inter-state shipments routed through IGST. A complete, audit-ready CSV can be exported with one click for monthly GST filing."*

---

### [07:15 – 08:15] Immutable Security Audit Ledger (`/audit`)
- **Visual:** Open `/audit`. Review append-only chronological log of all operator actions: AWB generation, stock adjustments, coupon creations, and failed login attempts with IP addresses.
- **Narrator (VO):**
  > *"For SOC-2 and ISO 27001 regulatory compliance, NEXUS maintains an immutable audit trail. Every write operation, price edit, order cancellation, and access attempt is recorded with operator identity, timestamp, and origin IP address, ensuring complete accountability."*

---

### [08:15 – 08:45] Conclusion & Operations Summary
- **Visual:** Overview of Admin Shell navigation, view storefront shortcut, and sign-out workflow.
- **Narrator (VO):**
  > *"With unified fulfillment, catalog control, tax reporting, and enterprise security, the NEXUS Operations Console delivers the end-to-end tooling required to operate modern e-commerce at scale."*
