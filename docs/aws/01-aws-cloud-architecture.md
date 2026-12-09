# 01 — AWS Cloud Architecture & Service Evaluation

## 1. Service Selection Matrix (Implemented vs Target AWS)

| Service | Nexus Use Case | Local / Dev Equivalent | Cost / Free-Tier Note | When NOT to Use |
|---|---|---|---|---|
| **Amazon S3** | Product images, Try-On outputs, GST invoice PDFs | Local `public/` or S3 Free Tier (5 GB) | Very low (~$0.023/GB/mo) | Never use EBS for shared static media across pods |
| **CloudFront** | Global CDN for S3 media + static assets | Direct localhost / Next.js | 1 TB/mo free tier | Avoid caching private `/api/me/*` or invoice presigned URLs |
| **Amazon ECR** | Private Docker image registry tagged by Git SHA | GHCR (`ghcr.io`) | 500 MB/mo free tier | Avoid `:latest` tags in production |
| **ECS Fargate vs EKS** | Managed container orchestration | Docker Compose + local K8s | ECS Fargate has $0 control-plane fee; EKS costs ~$73/mo just for control plane | Do **not** provision EKS for small/dev workloads; prefer ECS Fargate or local K8s until multi-service scale justifies EKS |
| **Amazon SQS (+ DLQ)** | Order, Email, Invoice, Inventory async queues | BullMQ / in-memory Outbox dispatcher | 1M requests/mo free | Don't use SQS for synchronous CRUD reads |
| **Amazon SNS** | Event fan-out (`OrderPlaced` -> Email + Analytics + Fulfilment) | In-process `EventBus` | 1M publishes/mo free | Don't use SNS alone when consumers need durable buffering/retries (pair SNS -> SQS) |
| **EventBridge** | Schema-driven event routing between domains | In-process `EventBus` | $1/million events | Overkill for 1-to-1 queue jobs |
| **ElastiCache (Redis)** | Product/category cache, rate limiting, stock holds | Local Redis (`6379`) + memory fallback | ~$12–$15/mo (`cache.t4g.micro`) | Never use Redis as sole source of truth for orders/payments |
| **Secrets Manager** | Production JWT, MongoDB, Razorpay, Shiprocket secrets | `.env.local` (gitignored) | $0.40/secret/mo | Never hardcode or commit secrets |
| **CloudWatch + OTel** | Structured JSON logs, metrics, alarms, tracing | Console JSON + `/api/health` | 5 GB logs free | Avoid high-cardinality metric labels (`userId`) |
| **IAM + GitHub OIDC** | Keyless CI/CD deploys & pod roles | Local dev keys | Free | Never store static `AWS_ACCESS_KEY_ID` in GitHub Secrets |

## 2. Mentor Key Comparisons
- **SQS vs SNS:** SQS is a **pull-based durable queue** (one consumer processes each message, supports DLQ & visibility timeout). SNS is a **push-based pub/sub topic** (fan-out to multiple SQS queues/lambdas at once).
- **ECS vs EKS:** ECS is AWS-native, simpler, and has **$0 control-plane cost**. EKS is managed Kubernetes (portable across clouds, rich ecosystem) with a **$73/mo control-plane fee** per cluster.
- **S3 vs EBS:** S3 is **object storage** (unlimited scale, 11 9s durability, HTTP/CloudFront native). EBS is **block storage** attached to a single EC2 instance (not shared across multi-AZ containers).
