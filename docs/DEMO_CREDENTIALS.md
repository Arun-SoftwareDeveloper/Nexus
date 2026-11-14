# Project NEXUS — Demonstration Accounts & Credentials

**Security Notice:** All accounts below are sandboxed demo accounts intended strictly for evaluation and demonstration purposes. Passwords are securely hashed with bcrypt.

---

## 1. Phase 19 Master Preconfigured Demo Accounts

| Persona | Email | Password | Role | Target Application | Key Test Scenarios |
|---|---|---|---|---|---|
| **Demo Customer** | `customer@demo.com` | `Customer@123` | `customer` | Storefront (`:3000`) | 15 preloaded orders, Indiranagar address, active wishlist, checkout & tracking |
| **Demo Admin** | `admin@demo.com` | `Admin@123` | `admin` | Admin Portal (`:3001`) | Products, Orders, Inventory, Reverse Logistics, Finance, Sales Analytics |
| **Demo Super Admin** | `superadmin@demo.com` | `SuperAdmin@123` | `superadmin` | Admin Portal (`:3001`) | Full executive rights, CEO Dashboard, Admin provisioning, Audit logs, Settings |

### Customer Demo Details
- **Email:** `customer@demo.com`
- **Password:** `Customer@123`
- **Name:** Rahul Verma
- **Phone:** `+91 98765 00001`
- **Default Delivery Address:**
  - Full Name: Rahul Verma
  - Address Line 1: `#108, 12th Main Road, HAL 2nd Stage`
  - Address Line 2: `Indiranagar`
  - City: `Bengaluru`, State: `Karnataka`, PIN: `560038`, Country: `India`
- **Storefront Login URL:** [http://localhost:3000/auth/login](http://localhost:3000/auth/login) (Includes 1-Click Demo Fill button)

### Admin Demo Details
- **Email:** `admin@demo.com`
- **Password:** `Admin@123`
- **Role:** `admin`
- **Name:** Aditi Nair
- **Permissions:** `products:read`, `products:write`, `inventory:read`, `inventory:write`, `orders:read`, `orders:write`, `orders:refund`, `customers:read`, `customers:write`, `finance:read`, `finance:export`, `promotions:read`, `promotions:write`, `analytics:read`, `settings:read`.
- **Admin Login URL:** [http://localhost:3001/auth/login](http://localhost:3001/auth/login) (Includes 1-Click Demo Fill button)

### Super Admin Demo Details
- **Email:** `superadmin@demo.com`
- **Password:** `SuperAdmin@123`
- **Role:** `superadmin`
- **Name:** Vikram Sengupta
- **Permissions:** Full unrestricted administrative privileges (`admin:manage`, `audit:read`, `settings:write`, `products:delete`, etc.)
- **Admin Login URL:** [http://localhost:3001/auth/login](http://localhost:3001/auth/login) (Includes 1-Click Demo Fill button)

---

## 2. Database Seeding & Reset Commands

To reset the database and seed the catalog, accounts, and 90-day order telemetry:

```bash
# Seed or Reset Demo Environment (Preconfigured accounts, 10,000 products, 120 customers, 550 orders)
npm run seed:demo

# Alias for complete reset & seed
npm run reset:demo
```

---

## 3. Active Demo Coupons & Promotion Codes

| Coupon Code | Discount Type | Discount Value | Cart Minimum | Usage Cap |
|---|---|---|---|---|
| **`SAVE10`** | Percentage | **10% OFF** | ₹999 | Capped at ₹1,000 |
| **`FIRST500`** | Flat Amount | **₹500 FLAT** | ₹2,499 | First purchase promo |
| **`NEXUSVIP`** | Percentage | **20% OFF** | ₹4,999 | Capped at ₹3,000 |

---

## 4. Razorpay India Test Payment Simulator

When the Razorpay checkout modal opens in **TEST MODE**, you may simulate any payment method:
- **UPI Simulation:** Select `Success` to simulate instant UPI push authorization.
- **Card Simulation:**
  - Card Number: `4000 0000 0000 0002` (Razorpay Test Card)
  - Expiry: Any future date (e.g. `12/28`)
  - CVV: `123`
- **Net Banking Simulation:** Select HDFC, ICICI, or SBI test simulator and click `Success`.
- **Cash on Delivery (COD):** Available for orders under ₹5,000.
