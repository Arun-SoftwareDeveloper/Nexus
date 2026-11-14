# Project NEXUS — Production Deployment & DevOps Runbook

**Target Architecture:** Containerized Next.js 15 App Router Micro-Frontends  
**Production Stack:** AWS AP-SOUTH-1 (Mumbai) / ECS Fargate + MongoDB Atlas M10 + AWS ElastiCache Redis 7  
**Container Engine:** Docker Multi-Stage Alpine Linux

---

## 1. Production Architecture Overview

```
                      Internet Traffic
                             │
                  [AWS CloudFront CDN]
                             │
              [Application Load Balancer (ALB)]
               ├── Port 443 (nexus-store.com) ──> Storefront ECS Service (:3000)
               └── Port 443 (admin.nexus-store.com) ──> Admin ECS Service (:3001)
                             │
               ┌─────────────┴─────────────┐
               ▼                           ▼
      [MongoDB Atlas M10]       [ElastiCache Redis 7]
        (Replica Set)            (Cluster Mode Enabled)
```

---

## 2. Environment Variables Checklist (`.env.production`)

Ensure the following variables are configured in AWS Systems Manager Parameter Store or Secrets Manager:

```ini
# Application URLs
APP_STOREFRONT_URL=https://nexus-store.com
APP_ADMIN_URL=https://admin.nexus-store.com
ALLOWED_ORIGINS=https://nexus-store.com,https://admin.nexus-store.com
NODE_ENV=production

# Database & Cache
MONGODB_URI=mongodb+srv://nexus_prod:<PASSWORD>@nexus-cluster.mongodb.net/nexus_prod?retryWrites=true&w=majority
REDIS_URL=rediss://:password@nexus-cache.xxxxxx.aps1.cache.amazonaws.com:6379

# Cryptography & JWT Secrets (256-bit randomly generated)
JWT_ACCESS_SECRET=c9f8a3d1b7e42f0a8d6e3c5b9a7f1e4d2c8a0b6d4e2f8a1c7e5b3d9f0a2e4b6c
JWT_REFRESH_SECRET=e7b4c1a9f0d2e8b6a3c5f1e4d7a0b2c8e6f3a9d1c7e5b2a0f4d8e6c1a3b7f9d2
COOKIE_SECRET=f1a4d8c2e0b7a9f6d3e5b1c8a4f0d2e7b9c6a3f1e8d4b2c0a7e5f3d1b9c6a4e2

# Razorpay India (Live Mode)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxx

# Logistics & Communications
SHIPROCKET_API_URL=https://apiv2.shiprocket.in/v1/external
SHIPROCKET_EMAIL=logistics@nexus-store.com
SHIPROCKET_PASSWORD=xxxxxxxxxxxxxxxx
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 3. Docker Containerization & Multi-Stage Builds

### Storefront Dockerfile (`apps/storefront/Dockerfile`)
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
RUN npm install -g turbo
COPY . .
RUN turbo prune @nexus/storefront --docker

FROM node:20-alpine AS installer
WORKDIR /app
COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/package-lock.json .
RUN npm ci

COPY --from=builder /app/out/full/ .
RUN npx turbo run build --filter=@nexus/storefront

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=installer /app/apps/storefront/.next/standalone ./
COPY --from=installer /app/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=installer /app/apps/storefront/public ./apps/storefront/public
EXPOSE 3000
CMD ["node", "apps/storefront/server.js"]
```

### Production Docker Compose Deployment
```bash
# Pull and launch production services locally or on EC2
docker compose -f infrastructure/docker/docker-compose.prod.yml up -d --build
```

---

## 4. Continuous Integration & Deployment (GitHub Actions)

### 4.1 CI Pipeline (`.github/workflows/ci.yml`)
- Triggers on all Pull Requests and pushes to `main`.
- Runs TypeScript strict verification (`tsc --noEmit`).
- Executes Vitest test suite (`npm test`).
- Audits dependencies for known vulnerabilities (`npm audit`).

### 4.2 Automated AWS Deployment (`.github/workflows/deploy-aws.yml`)
- Authenticates with AWS via OpenID Connect (OIDC) without long-lived access keys.
- Builds multi-stage Docker images for `@nexus/storefront` and `@nexus/admin`.
- Pushes images tagged with commit SHA to Amazon Elastic Container Registry (ECR).
- Triggers rolling zero-downtime task definitions on Amazon ECS Fargate.
