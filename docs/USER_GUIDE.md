# Project NEXUS — Customer User Guide & Shopping Manual

**Platform:** NEXUS Contemporary & Luxury Storefront  
**Storefront URL:** [http://localhost:3000](http://localhost:3000)  
**Target Audience:** Customers, Guest Shoppers, and Customer Concierge Teams

---

## 1. Getting Started & Account Registration

### 1.1 Account Registration
1. In the top navigation bar, click on **Account** or visit [http://localhost:3000/auth/register](http://localhost:3000/auth/register).
2. Enter your **First Name**, **Last Name**, **Email Address**, **Mobile Number**, and **Password**.
3. Passwords must be at least 8 characters with at least one uppercase letter and one number.
4. Click **Create Account**. A secure session will be established and you will receive a welcome notification.

### 1.2 Customer Sign In & Sign Out
- **Sign In:** Go to [http://localhost:3000/auth/login](http://localhost:3000/auth/login), provide your registered email and password, and click **Sign In**.
- **Demo Customer Credentials:**
  - Email: `priya@example.com`
  - Password: `CustomerPassword2026!`
- **Sign Out:** Go to **Account** $\to$ Click **Sign Out**. This clears your session cookies (`nexus_token`, `nexus_refresh`) and closes active cart sessions.

---

## 2. Browsing & Product Discovery

### 2.1 Exploring the Homepage
The homepage features editorial collections, seasonal lookbooks, and direct category entry points:
- **Men's Clothing:** Tailored blazers, merino wool knitwear, and cotton poplin shirts.
- **Women's Clothing:** Silk slip dresses, trench coats, and cashmere apparel.
- **Accessories:** Full-grain leather bags, wallets, and silk pocket squares.
- **Footwear & Living:** Goodyear welted shoes and artisanal home essentials.

### 2.2 Product Catalog, Filtering & Virtualized Infinite Scrolling
Visit the full catalog at [http://localhost:3000/products](http://localhost:3000/products):
- **Real-Time Debounced Search:** Type keywords (e.g. `blazer`, `cashmere`, `leather`) into the search bar. Suggestions and results update dynamically without reloading.
- **Category Filter Tabs:** Click **All**, **Men's Clothing**, **Women's Clothing**, or **Accessories** to filter catalog collections.
- **Sort Options:**
  - *Newest Arrivals* (Default)
  - *Price: Low to High*
  - *Price: High to Low*
  - *Customer Rating*
- **Seamless Infinite Scroll:** As you scroll down the page, our Intersection Observer automatically loads subsequent batches of items without lag, allowing you to browse through 10,000+ items smoothly.
- **Manual Load More:** If preferred, click the **Load More Products** button at the base of the grid.

---

## 3. Product Details & Selection (PDP)

1. Click any product card from the catalog to open its Product Details Page.
2. **Image Gallery:** Review high-resolution garment imagery from multiple angles.
3. **Size & Variant Selection:** Select your size (`38`, `40`, `42` / `S`, `M`, `L`, `XL`). The price, SKU, and available inventory update immediately.
4. **Stock Reserve Indicator:** If an item has 5 or fewer units remaining, a prominent alert (`Only X units left`) will indicate scarcity.
5. **Add to Bag:** Click **Add to Bag**. The slide-out cart drawer smoothly animates from the right, showing your updated items and totals.

---

## 4. Shopping Bag & Promotional Coupons

### 4.1 Bag Operations
- **Adjust Quantity:** Use the `+` and `-` controls to increase or decrease quantities. Inventory checks ensure you cannot exceed available stock.
- **Remove Items:** Click the trash icon to remove an item.
- **Tiered Shipping Calculation:**
  - Orders under ₹999 incur a flat delivery fee (₹49 within-state, ₹99 inter-state).
  - Orders of **₹999 or more automatically qualify for FREE Shipping**.

### 4.2 Applying Promo Codes
In the cart drawer or bag page:
1. Enter `SAVE10` in the coupon field to receive an instant **10% discount** (capped at ₹850).
2. Enter `FIRST100` for a flat **₹100 discount** on your order.
3. Click **Apply**. The discount is immediately deducted from your subtotal.

---

## 5. Checkout & Payment

### 5.1 Multi-Step Checkout Workflow
1. Click **Proceed to Checkout** or visit [http://localhost:3000/checkout](http://localhost:3000/checkout).
2. **Delivery Address:**
   - Select an existing saved address or add a new delivery location.
   - Enter your full name, 6-digit Indian PIN code, city, and state.
3. **Payment Method:**
   - **Razorpay (Prepaid):** Supports UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards (Visa, Mastercard, RuPay), NetBanking, and Wallets.
   - **Cash on Delivery (COD):** Available on orders up to ₹5,000 for serviceable PIN codes. Orders above ₹5,000 mandate secure online payment.

### 5.2 Razorpay Payment Flow
1. Click **Complete Checkout with Razorpay**.
2. The official Razorpay payment modal pops up securely.
3. In **TEST MODE**, you can simulate any payment method or select success/failure.
4. Once verified on the server, you will be automatically redirected to `/checkout/success` with your unique Order ID (`NX-2026-XXXX`).

---

## 6. Order Tracking & Post-Purchase Services

### 6.1 Tracking an Order
- Visit [http://localhost:3000/orders/track](http://localhost:3000/orders/track).
- Enter your **Order Number** (e.g. `NX-2026-0089`) and your registered phone number.
- The tracking dashboard displays live courier status, Shiprocket AWB tracking numbers, and fulfillment timelines.

### 6.2 Returns & Cancellations
- Orders in `CONFIRMED` or `PACKED` state can be cancelled immediately from **Account $\to$ Order History** for a 100% automated refund to the original payment source.
- Delivered items can be returned within 14 days of delivery.
