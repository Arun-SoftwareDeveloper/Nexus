# Project NEXUS — Demonstration Accounts & Credentials

**Security Notice:** All accounts below are sandboxed demo accounts intended strictly for local development and demonstration purposes. No production secrets or live bank credentials are used.

---

## 1. Customer Demo Accounts

### Primary Demo Customer
- **Role:** `customer`
- **Email:** `priya@example.com`
- **Password:** `CustomerPassword2026!`
- **First Name:** Priya
- **Last Name:** Sharma
- **Mobile Number:** `+91 98765 43210`
- **Pre-configured Address:**
  - Full Name: Priya Sharma
  - Address: `#42, 4th Cross, 100ft Road, Indiranagar`
  - City: `Bengaluru`
  - State: `Karnataka`
  - PIN Code: `560038`
  - Country: `India`

### Guest Checkout Simulator
- **Guest Email:** `guest.shopper@nexus-demo.com`
- **Guest Phone:** `+91 98111 22334`

---

## 2. Admin & SuperAdmin Demo Accounts

### SuperAdmin Account (Full System Authorization)
- **Role:** `superadmin`
- **Access URL:** [http://localhost:3001/auth/login](http://localhost:3001/auth/login)
- **Email:** `admin@nexus-store.com`
- **Password:** `AdminPassword2026!`
- **First Name:** Super
- **Last Name:** Admin
- **MFA Simulation Code:** `123456`
- **Permissions:** Unrestricted (`products:*`, `inventory:*`, `orders:*`, `finance:*`, `promotions:*`, `settings:*`, `audit:read`).

---

## 3. Active Demo Coupons & Promotion Codes

| Coupon Code | Discount Type | Discount Value | Cart Minimum | Usage Cap |
|---|---|---|---|---|
| **`SAVE10`** | Percentage | **10% OFF** | ₹999 | Capped at ₹850 |
| **`FIRST100`** | Flat Amount | **₹100 FLAT** | ₹499 | None |
| **`FESTIVE25`** | Percentage | **25% OFF** | ₹5,000 | Capped at ₹2,500 |

---

## 4. Razorpay India Test Payment Simulator

When the Razorpay checkout modal opens in **TEST MODE**, you may simulate any payment method:
- **UPI Simulation:** Select `Success` to simulate immediate UPI push notification capture.
- **Card Simulation:**
  - Card Number: `4000 0000 0000 0002` (Razorpay Test Card)
  - Expiry: Any future date (e.g. `12/28`)
  - CVV: `123`
  - OTP: `123456`
- **Failure Simulation:** Select `Failure` to observe graceful error recovery and payment retry handling.
