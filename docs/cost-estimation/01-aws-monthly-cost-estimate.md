# 01 — AWS & Infrastructure Monthly Cost Estimation

> **Policy:** No paid AWS resources are provisioned without explicit approval. Development runs locally (Docker Compose / local K8s) or on AWS Free Tier.

| Environment | Compute | Database & Cache | Storage, CDN & Messaging | Est. Monthly Cost (USD) |
|---|---|---|---|---|
| **Local Dev** | Local Node / Docker Desktop / kind | Local MongoDB + Redis (memory fallback) | Local / Free-tier sandbox | **\$0 / mo** |
| **AWS Staging (Minimal)** | 2x ECS Fargate (`0.25 vCPU / 0.5 GB`) or 1x `t4g.small` EC2 | MongoDB Atlas `M0` (Free) + ElastiCache `t4g.micro` (or in-cluster Redis) | S3 + CloudFront + SQS/SNS (Free Tier) + Secrets Manager (3 secrets) | **~\$18 – \$35 / mo** |
| **AWS Production (HA)** | ECS Fargate (2+ tasks/AZ behind ALB) or EKS (`$73` control plane + 2x `t3.medium`) | MongoDB Atlas `M10` (`~\$57`) + ElastiCache `t4g.small` (`~\$24`) | S3 + CloudFront + SQS/SNS/EventBridge + CloudWatch + WAF + Secrets Manager | **~\$160 – \$280 / mo** |
