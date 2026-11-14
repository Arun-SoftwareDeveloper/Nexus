# Project NEXUS — Database Schema & Data Models

**Database Engine:** MongoDB 7.0 (Replica Set) with Mongoose ODM  
**Cache Engine:** Redis 7.2 Alpine (ioredis)  
**Package Location:** `@nexus/db` (`packages/db`)

---

## 1. MongoDB Collections Overview

| Collection Name | Model Name | Primary Purpose |
|---|---|---|
| `users` | `UserModel` | Customer accounts, bcrypt hashes, verified addresses |
| `adminusers` | `AdminUserModel` | Administrative operators, roles (`superadmin`, `ops`), permissions |
| `categories` | `CategoryModel` | Master hierarchy, slugs, ancestor trees, sort orders |
| `products` | `ProductModel` | Catalog master with embedded variant arrays and media |
| `orders` | `OrderModel` | Customer orders, line items, paise financial totals, tracking |
| `carts` | `CartModel` | Persistent shopping sessions, reserved stock locks |
| `coupons` | `CouponModel` | Promotional discount codes, rules, and usage quotas |
| `auditlogs` | `AuditLogModel` | Immutable append-only audit trail for administrative changes |
| `systemsettings` | `SystemSettingModel` | Global shipping fees, free shipping caps, COD limits |

---

## 2. Core Mongoose Schemas & Field Definitions

### 2.1 Product Schema (`ProductModel`)
```typescript
{
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  shortDescription: { type: String },
  description: { type: String, required: true },
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  tags: [{ type: String, index: true }],
  images: [{
    url: { type: String, required: true },
    altText: { type: String },
    sortOrder: { type: Number, default: 0 },
    isPrimary: { type: Boolean, default: false }
  }],
  variants: [{
    sku: { type: String, required: true, uppercase: true, trim: true },
    attributeCombination: { type: Schema.Types.Mixed, required: true },
    price: { type: Number, required: true }, // stored in integer paise
    compareAtPrice: { type: Number },
    costPrice: { type: Number },
    stock: { type: Number, required: true, default: 0, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    isAvailable: { type: Boolean, default: true }
  }],
  attributes: [{
    name: { type: String, required: true },
    values: [{ type: String, required: true }]
  }],
  isFeatured: { type: Boolean, default: false, index: true },
  isAvailable: { type: Boolean, default: true, index: true },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  gstRate: { type: Number, enum: [5, 12, 18, 28], default: 12 },
  brand: { type: String, default: 'NEXUS' }
}
```

### 2.2 Compound & Full-Text Indexes
To achieve sub-50ms query latencies across 10,000+ items:
1. **Full-Text Search Index:**
   ```javascript
   ProductSchema.index({ title: 'text', description: 'text', tags: 'text' });
   ```
2. **Faceted Filtering Compound Index:**
   ```javascript
   ProductSchema.index({ status: 1, categoryId: 1, isAvailable: 1, createdAt: -1 });
   ```
3. **Price Range Sorting Index:**
   ```javascript
   ProductSchema.index({ status: 1, 'variants.price': 1 });
   ```

---

## 3. Order Schema (`OrderModel`)
```typescript
{
  orderNumber: { type: String, required: true, unique: true, uppercase: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
    index: true
  },
  items: [{
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    sku: String,
    title: String,
    attributeCombination: Schema.Types.Mixed,
    quantity: Number,
    unitPrice: Number, // in paise
    totalPrice: Number, // in paise
    gstRate: Number,
    gstAmount: Number
  }],
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema,
  couponApplied: {
    code: String,
    discountAmount: Number
  },
  subtotal: Number, // in paise
  discountAmount: Number,
  shippingCharge: Number,
  taxTotal: Number,
  grandTotal: Number,
  paymentMethod: { type: String, enum: ['razorpay', 'cod'] },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'] },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  awbCode: String,
  courierName: String,
  statusHistory: [{
    status: String,
    timestamp: Date,
    actorType: String,
    reason: String
  }]
}
```

---

## 4. Seeding Data Procedures

### Standard Baseline Seed (Quick Demo)
```bash
npm run seed
```
- Inserts Men's, Women's, and Accessories categories.
- Inserts demo products with multiple size/color variants.
- Inserts demo SuperAdmin (`admin@nexus-store.com`) and Customer (`priya@example.com`).
- Inserts coupons (`SAVE10`, `FIRST100`) and sample order `NX-2026-0089`.

### High-Volume 10,000+ Products Catalog Seed
```bash
npm run seed:10k
```
- Populates 10,000 realistic products with high-resolution imagery across 5 categories.
- Inserts in chunks of 500 documents via high-speed unordered batching.
