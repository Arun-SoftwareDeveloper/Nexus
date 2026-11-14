# Project NEXUS — Security Architecture & Hardening Guide

**Classification:** Enterprise Security Specification  
**Compliance Standard:** OWASP Top 10 (2021/2026), SOC-2 Type II, ISO/IEC 27001  
**Target Applications:** Customer Storefront (`:3000`) & Admin Console (`:3001`)

---

## 1. Authentication & Identity Management

### 1.1 Password Hashing & Salt Rounds
- **Algorithm:** `bcryptjs` with salt round factor 12.
- **Entropy Requirement:** Passwords must meet minimum 8 characters with at least one uppercase letter, one digit, and one special character (enforced via `registerSchema` in `@nexus/validators`).
- **Timing Defense:** Plain-text passwords are never compared using standard string equality; `bcrypt.compare` uses constant-time byte comparisons to defeat side-channel timing analysis.

### 1.2 Access & Refresh Token Lifecycle
- **Dual-Token Pattern:**
  - **Access Token:** Short-lived JWT (15 minutes). Signed with `JWT_ACCESS_SECRET` (256-bit). Contains `sub` (User ID), `role`, and `email`.
  - **Refresh Token:** Long-lived opaque cryptographic token (7 days) generated via `crypto.randomBytes(32).toString('hex')`.
  - **Database Hash:** The plain refresh token is returned to the client and stored in an HttpOnly secure cookie (`nexus_refresh`), while its SHA-256 hash (`crypto.createHash('sha256').update(token).digest('hex')`) is stored in the database.
  - **Token Rotation:** Every token refresh cycle invalidates the old token hash and issues a new pair.

### 1.3 Cookie Hardening
All session and refresh cookies are configured with strict attributes:
```typescript
{
  httpOnly: true,                 // Prevents JavaScript access (XSS defense)
  secure: config.isProduction,    // Mandates HTTPS transport in production
  sameSite: 'strict',             // Mitigates Cross-Site Request Forgery (CSRF)
  path: '/api/auth',              // Scoped to auth endpoints for refresh tokens
  maxAge: 7 * 24 * 60 * 60        // Strict 7-day expiration
}
```

---

## 2. Role-Based Access Control (RBAC)

Project NEXUS enforces a strict 9-role administrative matrix alongside customer roles:
- **Customer Roles:** `customer`, `guest_customer`.
- **Administrative Roles:**
  - `superadmin`: Unrestricted access across all domains, system settings, and audit logs.
  - `store_admin`: Catalog, orders, and promotions management.
  - `inventory_manager`: Warehouse allocation, threshold alerts, stock reconciliation.
  - `finance_manager`: GST reports, turnover analysis, refund authorization.
  - `customer_support`: Order tracking, customer inquiry inspection, address updates.

---

## 3. Payment Gateway Security (Razorpay India)

### 3.1 Server-Side Order Generation
- Payment orders are **never created on the client side**.
- Cart line items, pricing, discounts, and tiered shipping are verified and summed on the server in integer paise before invoking Razorpay API `orders.create`.

### 3.2 Timing-Safe HMAC-SHA256 Signature Verification
Upon payment completion, the client returns:
`razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
The server computes:
```typescript
const body = orderId + '|' + paymentId;
const expectedSignature = crypto
  .createHmac('sha256', config.payments.razorpayKeySecret)
  .update(body)
  .digest('hex');

const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
const receivedBuffer = Buffer.from(signature, 'utf8');

const isValid =
  expectedBuffer.length === receivedBuffer.length &&
  crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
```
*Using `crypto.timingSafeEqual` with length validation guarantees resistance to timing attacks.*

### 3.3 Webhook Idempotency & Tamper Proofing
- Razorpay webhook payloads are verified using the dedicated `RAZORPAY_WEBHOOK_SECRET` against header `x-razorpay-signature`.
- Duplicate webhook payloads (`payment.captured`, `order.paid`) are processed idempotently: if an order is already marked `paid`, redundant stock decrements and invoice generations are safely skipped.

---

## 4. Database & Query Injection Defense

- **Mongoose ODM Type Casting:** Prevents NoSQL `$gt`, `$ne`, or JavaScript injection in query objects.
- **Lean Projection:** Sensitive fields like `passwordHash`, `refreshTokens`, and MFA secrets are explicitly stripped from JSON payloads:
  ```typescript
  UserModel.find({ role: 'customer' }).select('-passwordHash -refreshTokens').lean();
  ```
- **Faceted Pagination Bounds:** API queries enforce maximum page limits (`limit: Math.min(requestedLimit, 100)`) preventing denial-of-service via resource exhaustion.

---

## 5. Security Incident Response & Audit Trail

- All administrative state modifications (stock adjustments, AWB courier dispatches, coupon creations, refunds, customer suspensions) are logged to the immutable `AuditLog` collection with operator email, target resource ID, and origin IP address.
- Failed administrative login attempts trigger Redis sliding-window rate limiters.
