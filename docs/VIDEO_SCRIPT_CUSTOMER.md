# Project NEXUS — Customer Journey Video Walkthrough Script

**Video Title:** Project NEXUS: Modern Luxury E-Commerce Customer Experience  
**Target Duration:** 10:30 minutes  
**Format:** 1080p 60fps Screencast + Professional Voiceover Narration  
**Recorded Media Asset:** `docs/videos/customer-walkthrough.webm`

---

## Chapter Breakdown & Narration Script

### [00:00 – 00:30] Introduction & Platform Identity
- **Visual:** Smooth opening transition onto the NEXUS homepage (`http://localhost:3000`). Hero banner with refined typography (*Playfair Display* and *Inter*) and subtle backdrop styling.
- **Narrator (VO):**
  > *"Welcome to Project NEXUS—an enterprise-grade, high-performance contemporary e-commerce platform built on Next.js 15, TypeScript, MongoDB Atlas, and Redis. In this walkthrough, we will explore the complete customer purchasing journey: from discovering tailored garments across a 10,000-product virtualized catalog to seamless multi-step checkout and Razorpay payment authorization."*

---

### [00:30 – 01:30] Homepage & Category Discovery
- **Visual:** Cursor moves across header navigation: Men's Clothing, Women's Clothing, Accessories, Bag, and Account. Hover effects highlight seasonal collections and editorial lookbooks.
- **Narrator (VO):**
  > *"The NEXUS storefront features an intentional, Refined Minimal aesthetic. The homepage welcomes shoppers with curated seasonal collections, direct category entry points, and instant stock indicators. Every interaction is optimized for zero layout shift and sub-100 millisecond response times."*

---

### [01:30 – 03:00] Product Catalog, Faceted Search & Infinite Virtualization
- **Visual:** Navigate to `/products`. Cursor types "blazer" in search bar. The grid filters smoothly within 400ms without full page reloads. Cursor scrolls down; additional product batches load seamlessly via Intersection Observer.
- **Narrator (VO):**
  > *"Navigating to the catalog, NEXUS is engineered to comfortably support over 10,000 active SKU records. Notice our real-time debounced search: typing 'blazer' immediately filters results without unnecessary API spam. As we scroll down, our native Intersection Observer sentinel triggers progressive batch loading, rendering products smoothly into the DOM while maintaining pristine 60-frame-per-second scrolling performance."*

---

### [03:00 – 04:00] Product Details Page (PDP) & Variant Selection
- **Visual:** Click on *Double-Breasted Wool-Cashmere Blazer*. The PDP loads with high-resolution image zoom, size selectors (`38`, `40`, `42`), color choices, fabric storytelling, and low-stock badge indicator.
- **Narrator (VO):**
  > *"Opening the Product Details Page, shoppers can inspect high-resolution imagery, review detailed fabric specifications, and choose between sizes and colors. Notice the dynamic price and stock indicator: selecting Size 40 instantly checks warehouse inventory locks and displays available quantities in real time."*

---

### [04:00 – 05:00] Account Registration & Secure Customer Login
- **Visual:** Click *Account* $\to$ *Sign In*. Demonstrate the login interface with demo user `priya@example.com` and password `CustomerPassword2026!`.
- **Narrator (VO):**
  > *"NEXUS implements a robust, security-first authentication system. Passwords are encrypted using bcrypt with 12 salt rounds. Upon sign-in, the server issues a short-lived 15-minute JWT access token alongside a secure, HttpOnly rotating refresh token, providing seamless authentication persistence across browser sessions."*

---

### [05:00 – 06:00] Shopping Bag, Tiered Shipping & Coupon Engines
- **Visual:** Add the blazer to bag. Cart drawer smoothly slides open from the right. Apply coupon `SAVE10`. The price recalculates instantly by -₹850.
- **Narrator (VO):**
  > *"Adding our tailored blazer to the bag opens the animated cart drawer. All monetary calculations are performed in 64-bit integer paise to prevent floating-point rounding errors. Applying promotional coupon 'SAVE10' instantly validates against MongoDB rules and deducts 10% capped at ₹850. Notice also that because our order value exceeds ₹999, free shipping is automatically unlocked."*

---

### [06:00 – 07:00] Multi-Step Checkout Workflow
- **Visual:** Proceed to `/checkout`. Select delivery address in Indiranagar, Bengaluru. Review GST tax breakdown (12% included) and courier options.
- **Narrator (VO):**
  > *"Our checkout workflow is designed for frictionless conversion. The customer verifies their delivery address with strict 6-digit Indian PIN code validation, which computes state-tier shipping and verifies Cash on Delivery eligibility. In compliance with commercial risk guidelines, COD is permitted up to ₹5,000, while larger luxury purchases mandate prepaid authorization."*

---

### [07:00 – 08:30] Razorpay Payment Gateway & Verification
- **Visual:** Click *Complete Checkout with Razorpay*. Razorpay modal opens in TEST MODE. Select simulated UPI/Card payment. Success event triggers server verification. Redirects to `/checkout/success`.
- **Narrator (VO):**
  > *"Clicking Pay initiates a secure server-side order with Razorpay. In test mode, we simulate instant UPI payment. Upon completion, the server performs a constant-time HMAC-SHA256 signature verification to prevent spoofing or replay attacks. The payment is confirmed, warehouse stock is atomically decremented, and the customer is redirected to their verified order receipt."*

---

### [08:30 – 09:30] Order Tracking & Self-Service Post-Purchase
- **Visual:** Navigate to `/orders/track`. Enter Order ID `NX-2026-0089`. Tracking timeline displays fulfillment progress, BlueDart courier dispatch, and printable GST tax invoice.
- **Narrator (VO):**
  > *"Customers can track their shipments anytime by entering their order number. The tracking screen presents real-time fulfillment milestones—from payment captured and warehouse packaging to courier dispatch with live AWB tracking codes and downloadable GST invoices."*

---

### [09:30 – 10:30] Conclusion & Technical Recap
- **Visual:** Return to homepage. Recap monorepo architecture, Turborepo, Next.js 15 App Router, TypeScript, and Docker containerization.
- **Narrator (VO):**
  > *"Project NEXUS represents a modern, production-grade e-commerce foundation—combining uncompromising luxury UI/UX with enterprise performance, rock-solid security, and scalable cloud deployment. Thank you for watching."*
