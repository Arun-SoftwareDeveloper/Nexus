# 01 — MongoDB Atlas & Schema Architecture

## 1. Environment Topology & Connection Resilience
- **Environments:** Separate clusters/databases for `development` (`nexus_ecommerce`), `staging` (`nexus_staging`), and `production` (`nexus_production` on MongoDB Atlas M10+ replica set).
- **Connection Pooling (`packages/db/src/index.ts`):** `maxPoolSize: 20`, `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 45000`, `retryWrites: true`, `w: 'majority'`.
- **Security:** Least-privilege DB user per environment, TLS enforced (`mongodb+srv://`), IP allowlist / VPC peering, credentials stored in `.env.local` (dev) and AWS Secrets Manager (prod).

## 2. Core Collections & Indexing Strategy

| Collection | Key Indexes | Purpose |
|---|---|---|
| `products` | `{ sku: 1 }` (unique), `{ slug: 1 }` (unique), `{ status: 1, categoryId: 1, 'variants.price': 1 }`, text index | 20,500+ SKU faceted `$facet` catalog queries |
| `orders` | `{ orderNumber: 1 }` (unique), `{ userId: 1, createdAt: -1 }`, `{ razorpayOrderId: 1 }` | Order history & payment reconciliation |
| `idempotency_keys` *(Phase 2/6)* | `{ scope: 1, key: 1 }` (unique), `{ expiresAt: 1 }` (TTL `expireAfterSeconds: 0`) | Duplicate checkout & webhook prevention |
| `outbox_events` *(Phase 2/6)* | `{ status: 1, nextAttemptAt: 1 }`, `{ eventId: 1 }` (unique) | Reliable async event publishing (Transactional Outbox) |
| `audit_logs` | `{ createdAt: -1 }`, `{ actorId: 1 }` | Immutable security & admin operations trail |

## 3. Media Storage Rule
- **Never store large images/PDFs in MongoDB BSON documents** (16 MB limit, high RAM/IOPS cost).
- Store **S3 object keys + CloudFront URLs + metadata** (`mimeType`, `sizeBytes`, `width`, `height`) in MongoDB.

## 4. Backups & Point-in-Time Recovery (PITR)
- Enable MongoDB Atlas **Continuous Cloud Backup** with PITR oplog tailing in production so accidental deletes/migrations can be restored to any second within the retention window.
