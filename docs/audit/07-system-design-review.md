# 07 — System Design & Architecture Review

## Architecture Overview
- **Pattern:** Modular Monolith inside a Turborepo monorepo (`apps/storefront`, `apps/admin`) sharing domain services (`@nexus/services`), Mongoose models (`@nexus/db`), and cache (`@nexus/cache`).
- **Database:** MongoDB 7.0 (`nexus_ecommerce`) with Mongoose connection pooling, indexed `Product` schemas, and `$facet` server-side pagination.
- **Caching:** L1 in-memory TTL cache (`MAX_MEMORY_CACHE_ITEMS = 2000`) + L2 Redis (`ioredis` with lazy connect and graceful offline fallback).
- **Integrations:** Razorpay (Orders + HMAC), Shiprocket (Logistics adapter), Resend / Native TLS Gmail SMTP, Pollinations/Ollama/HuggingFace Open-Source LLMs.

## Scalability Assessment
| Scale Tier | Readiness | Bottlenecks & Recommendations |
| :--- | :--- | :--- |
| **1,000 users** | **Ready** (once build/security fixed) | Current single-node MongoDB + Next.js + L1 memory cache handles this comfortably. |
| **10,000 users** | **Needs Redis & Indexes** | Enable Redis (`6379`) so cache & sessions are shared across instances; add rate limiting. |
| **100,000 users** | **Needs Read Replicas & CDN** | MongoDB Replica Set read preference (`secondaryPreferred`), CloudFront/S3 for product & try-on media instead of base64 data URIs in MongoDB. |
| **1,000,000 users** | **Needs Async Queues & Search** | Offload email/AI/try-on jobs to BullMQ/SQS workers (`@nexus/queue` currently stubbed), move full-text search to Atlas Search / Meilisearch / Elasticsearch. |

## Key Architectural Risks
1. **Base64 Image Bloat:** `VirtualTryOn` stores generated base64 images directly instead of object storage (S3/R2), which will bloat MongoDB documents at scale.
2. **In-Memory Outbox (`EMAIL_OUTBOX`):** Stored in process memory (`email.service.ts`), lost on restart and not shared across replicas.
