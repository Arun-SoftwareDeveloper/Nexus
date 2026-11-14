# Project NEXUS — Demonstration Video Production Shot List

**Production Standard:** 1080p Full HD (1920×1080), 60 FPS, 16:9 Aspect Ratio  
**Assets Directory:** `docs/videos/` and `docs/assets/screenshots/`

---

## 1. Customer Storefront Walkthrough Shots (`customer-walkthrough.webm`)

| Shot # | Timestamp | Framing / Route | On-Screen Action | Corresponding Screenshot |
|---|---|---|---|---|
| **CS-01** | `00:00 - 00:30` | Full Window (`http://localhost:3000`) | Hero section reveal, brand typography, navbar hover | `01-homepage.png` |
| **CS-02** | `00:30 - 01:30` | Desktop Viewport (`/`) | Category cards: Men, Women, Accessories | `01-homepage.png` |
| **CS-03** | `01:30 - 02:15` | Catalog Grid (`/products`) | Search input typing "blazer", debounced filter | `02-product-catalog.png` |
| **CS-04** | `02:15 - 03:00` | Infinite Scroll (`/products`) | Continuous scrolling, IntersectionObserver load | `02b-product-catalog-scrolled.png` |
| **CS-05** | `03:00 - 04:00` | PDP (`/products/:slug`) | Image gallery zoom, size button click, stock count | `03-product-details.png` |
| **CS-06** | `04:00 - 04:45` | Auth View (`/auth/login`) | Input email & password, submit authentication | `08-auth-login.png` |
| **CS-07** | `04:45 - 05:45` | Cart Drawer (`/cart`) | Add item to bag, slide animation, coupon apply | `04-cart-bag.png` |
| **CS-08** | `05:45 - 07:00` | Checkout (`/checkout`) | Address selection, PIN validation, payment toggle | `05-checkout-flow.png` |
| **CS-09** | `07:00 - 08:15` | Razorpay Gateway Modal | Simulated UPI payment capture, verification | `06-payment-success.png` |
| **CS-10** | `08:15 - 09:30` | Tracking (`/orders/track`) | Order lookup, courier AWB display, invoice | `07-order-tracking.png` |
| **CS-11** | `09:30 - 10:30` | Customer Account (`/account`) | Order history list, view shipment tracking | `08c-account-orders.png` |

---

## 2. Admin Operations Console Shots (`admin-walkthrough.webm`)

| Shot # | Timestamp | Framing / Route | On-Screen Action | Corresponding Screenshot |
|---|---|---|---|---|
| **AD-01** | `00:00 - 00:45` | Admin Login (`http://localhost:3001/auth/login`) | Enter admin credentials + 6-digit TOTP | `08-auth-login.png` |
| **AD-02** | `00:45 - 01:45` | Operations Dashboard (`/`) | Metric cards: GMV, Fulfillment Queue, Alerts | `09-admin-dashboard.png` |
| **AD-03** | `01:45 - 02:30` | Catalog Registry (`/products`) | Filter products by category, search by SKU | `10-admin-products.png` |
| **AD-04** | `02:30 - 03:15` | Product Studio (`/products/new`) | Form entry, auto-slug generator, variant builder | `10b-admin-new-product.png` |
| **AD-05** | `03:15 - 04:30` | Orders Pipeline (`/orders`) | Filter by "Packed", click "Assign AWB", status SHIPPED | `11-admin-orders.png` |
| **AD-06** | `04:30 - 05:15` | Inventory Desk (`/inventory`) | Low stock alerts, click +5 stock reconciliation | `12-admin-inventory.png` |
| **AD-07** | `05:15 - 06:00` | Customer Registry (`/customers`) | Review customer LTV and toggle suspension switch | `13-admin-customers.png` |
| **AD-08** | `06:00 - 06:45` | Coupon Manager (`/coupons`) | View active coupons, click "Create Coupon" | `14-admin-coupons.png` |
| **AD-09** | `06:45 - 07:45` | GST & Finance (`/finance`) | State-wise GST breakdown matrix, GSTR-1 CSV export | `15-admin-finance.png` |
| **AD-10** | `07:45 - 08:15` | Audit Ledger (`/audit`) | Append-only event history with IP addresses | `16-admin-audit.png` |
| **AD-11** | `08:15 - 08:45` | Settings Panel (`/settings`) | Update shipping threshold and COD ceiling | `17-admin-settings.png` |
