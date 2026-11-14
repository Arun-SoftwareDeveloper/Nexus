# Project NEXUS — Diagnostic & Troubleshooting Manual

**Target Audience:** DevOps Engineers, Support Engineers, and System Administrators  
**Scope:** Root-cause analysis and remediation for common development, deployment, and runtime issues.

---

## 1. Authentication & Session Diagnostic Matrix

### Symptom: Customer login succeeds but refreshing the page logs user out
- **Root Cause:** Browser rejected the `nexus_token` or `nexus_refresh` cookie due to `Secure` flag on plain HTTP, or invalid `SameSite` attribute.
- **Solution:** In local development, ensure `config.isProduction` evaluates to `false` (which sets `secure: false`). In production, verify SSL certificate termination on ALB/CloudFront so HTTPS transport is strictly observed.

### Symptom: `401 Unauthorized` on protected route handlers
- **Root Cause:** Token expired (15m limit) or `Bearer` header missing in API request.
- **Solution:** Verify client is transmitting the `Authorization: Bearer <accessToken>` header, or check whether the refresh token endpoint (`/api/auth/refresh`) is automatically invoked by the HTTP client interceptor.

---

## 2. Database & Caching Diagnostics

### Symptom: `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`
- **Root Cause:** Local MongoDB daemon or Docker container is not active.
- **Solution:** Run `docker compose up -d mongodb` or check whether port 27017 is bound by an existing instance via `netstat -ano | findstr 27017`.

### Symptom: `[Redis Offline Warning] Falling back to direct database query`
- **Root Cause:** Redis is not running locally or port 6379 is unreachable.
- **Expected Behavior:** NEXUS has built-in graceful degradation: when Redis is unreachable, the application continues to operate seamlessly by routing reads directly to MongoDB Atlas.
- **Solution (Optional):** Start local Redis via `docker compose up -d redis`.

---

## 3. Payment Gateway & Razorpay Diagnostics

### Symptom: `Invalid payment signature. Transaction rejected.`
- **Root Cause:** Mismatch between server `RAZORPAY_KEY_SECRET` and the key used by the frontend modal, or corrupted payload string.
- **Solution:**
  1. Confirm `RAZORPAY_KEY_SECRET` in `.env` matches the key ID configured in `RAZORPAY_KEY_ID`.
  2. Verify payload string concatenation strictly adheres to `${razorpayOrderId}|${razorpayPaymentId}`.
  3. Ensure timing-safe equality comparison is used with matching buffer lengths.

### Symptom: Razorpay Webhook fails with HTTP 400
- **Root Cause:** Invalid `x-razorpay-signature` header or mismatched `RAZORPAY_WEBHOOK_SECRET`.
- **Solution:** Ensure the webhook secret configured in the Razorpay Merchant Dashboard under *Settings $\to$ Webhooks* exactly matches `process.env.RAZORPAY_WEBHOOK_SECRET`.

---

## 4. Product Catalog & Virtualization Diagnostics

### Symptom: High-volume catalog queries slow down ($> 500\text{ms}$)
- **Root Cause:** Missing compound database index for faceted queries.
- **Solution:** Re-index MongoDB collections by executing:
  ```javascript
  db.products.createIndex({ status: 1, categoryId: 1, isAvailable: 1, createdAt: -1 });
  db.products.createIndex({ title: "text", description: "text", tags: "text" });
  ```

### Symptom: Infinite scroll stops loading additional items
- **Root Cause:** The `IntersectionObserver` sentinel element is not reaching the viewport, or `hasMore` was set to false prematurely.
- **Solution:** Check the API response `meta.hasMore` flag. Confirm the sentinel has a non-zero height or `rootMargin: '400px'` to trigger requests proactively before the user hits the exact page bottom.
