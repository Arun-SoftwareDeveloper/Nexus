# 13 — $0 Open-Source Stack & Step-by-Step GitHub → CI/CD → Hosting & Domain Guide

## 1. 100% Open-Source / $0 Cost Stack

| Layer | Open-Source / $0 Tool | Paid AWS Equivalent (Optional Later) |
|---|---|---|
| **Apps** | Next.js 15, React, TypeScript, Tailwind CSS (MIT) | Same (ECS Fargate / EC2) |
| **Database** | MongoDB Community / Docker `mongo:7.0` or Atlas **M0 Free Tier** | MongoDB Atlas M10+ |
| **Cache & Rate Limit** | Redis 7.2 Alpine + in-memory fallback (`@nexus/cache`) | Amazon ElastiCache |
| **Object Storage (S3)** | Local `/uploads` or **MinIO** (`docker compose --profile oss-tools up -d`, port `9000`/`9001`) | Amazon S3 (5 GB Free Tier) |
| **Email Testing / SMTP** | **Mailpit** (`http://localhost:8025`) or Gmail SMTP (`nexusoperations001@gmail.com`) | Amazon SES |
| **Container Registry** | **GitHub Container Registry (`ghcr.io`)** — free for public repos | Amazon ECR (500 MB Free Tier) |
| **CI/CD** | **GitHub Actions** — free for public repos | AWS CodePipeline / GitHub OIDC -> ECS |
| **Free Domain & HTTPS** | **DuckDNS** (`*.duckdns.org`) + **Let's Encrypt**, **Cloudflare Tunnel** (`*.trycloudflare.com`), or **Render / Fly.io** | Route 53 + ACM |

---

## 2. Step-by-Step: GitHub → CI/CD → Free Hosting / AWS Free Tier

### Step 1: Push Your Open-Source Repo to GitHub ($0)
1. Create a **Public** repository named `nexus-ecommerce` on GitHub (`https://github.com/new`).
2. Verify `.env` and `.env.local` are not tracked (`git status`), then commit and push:
   ```bash
   git add .
   git commit -m "feat: cloud-native open-source nexus ecommerce platform"
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/nexus-ecommerce.git
   git push -u origin master
   ```

### Step 2: Automatic GitHub Actions CI/CD & GHCR ($0)
Once pushed, `.github/workflows/` automatically runs:
1. `ci.yml` — Lint, Turborepo build (`11/11`), and Vitest (`19/19` suites).
2. `docker-build.yml` — Builds `storefront` & `admin` Docker images and publishes them to:
   - `ghcr.io/<YOUR_GITHUB_USERNAME>/nexus-storefront:latest`
   - `ghcr.io/<YOUR_GITHUB_USERNAME>/nexus-admin:latest`
3. `security-scan.yml` — Runs `npm audit` and Trivy vulnerability scans.

### Step 3: Get a Free Domain / Subdomain & HTTPS ($0)
- **Option A (Instant Free HTTPS Tunnel — Zero Server Cost):**
  Run your local stack (`docker compose up -d` or `npm run dev`) and expose it with Cloudflare Quick Tunnel:
  ```bash
  cloudflared tunnel --url http://localhost:3002
  ```
  You immediately get a public `https://<random>.trycloudflare.com` URL.
- **Option B (Free Custom Subdomain via DuckDNS + Free Cloud VM / AWS EC2 Free Tier):**
  1. Register a free subdomain at `https://www.duckdns.org` (e.g. `nexus-shop.duckdns.org`).
  2. Point it to your VM's public IP (AWS EC2 `t2.micro`/`t3.micro` 12-month Free Tier, Oracle Cloud Always Free VM, or a free Render/Fly.io app).
  3. On the VM, run Caddy or Nginx + Certbot for automatic free Let's Encrypt HTTPS, and pull your GHCR images:
     ```bash
     docker compose pull && docker compose up -d
     ```
- **Option C (AWS ECS + ECR when ready):**
  Use `.github/workflows/deploy-aws-ecs.yml` with an IAM OIDC role (`AWS_DEPLOY_ROLE_ARN` in GitHub Secrets) so GitHub Actions pushes Git-SHA-tagged images to ECR without storing static AWS keys.
