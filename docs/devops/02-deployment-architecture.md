# 02 — Deployment Architecture

```
GitHub (main / master)
  ├── CI (.github/workflows/ci.yml) -> npm ci, npm test, npm run build
  ├── Security (.github/workflows/security-scan.yml) -> npm audit
  ├── Docker Build (.github/workflows/docker-build.yml) -> GHCR (ghcr.io/<owner>/nexus-storefront, nexus-admin)
  └── Deploy (.github/workflows/deploy-dev.yml) -> kubectl apply -k k8s/overlays/dev (namespace: nexus-dev)
         │
         ▼
Ingress (nginx: nexus-dev.<domain> -> storefront:80, nexus-admin-dev.<domain> -> admin:80)
  ├── Deployment: nexus-storefront (ClusterIP:80 -> 3000, /api/health probes)
  ├── Deployment: nexus-admin (ClusterIP:80 -> 3001, /api/health probes)
  └── Internal DB/Cache: MongoDB (27017, unexposed) + Redis (6379, unexposed)
```
