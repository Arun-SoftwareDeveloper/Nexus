# 09 – Health Checks & Monitoring

## 1. Application Health Endpoints

Both Next.js applications expose a lightweight JSON health endpoint:

- **Storefront:** `GET /api/health` (`apps/storefront/app/api/health/route.ts`)
- **Admin Console:** `GET /api/health` (`apps/admin/app/api/health/route.ts`)

Response payload:
```json
{
  "status": "ok",
  "service": "storefront",
  "timestamp": "2026-12-01T...",
  "uptimeSeconds": 42,
  "database": "connected"
}
```

## 2. Docker & Kubernetes Probes

- **Docker Compose / Dockerfile `HEALTHCHECK`:**
  - `INTERVAL=30s`, `TIMEOUT=5s`, `START_PERIOD=15s`, `RETRIES=3`
  - Executes `wget -qO- http://127.0.0.1:<port>/api/health || exit 1`
- **Kubernetes Probes (`k8s/base/*-deployment.yaml`):**
  - `readinessProbe`: `httpGet /api/health` on port `3000` (storefront) / `3001` (admin), `initialDelaySeconds: 10`, `periodSeconds: 10`.
  - `livenessProbe`: `httpGet /api/health` on port `3000` (storefront) / `3001` (admin), `initialDelaySeconds: 20`, `periodSeconds: 20`.

## 3. Recommended Production Observability

- Scrape container stdout/stderr JSON logs with Loki / CloudWatch / Datadog.
- Track HTTP 5xx rates, p95 latency on `/api/products` and `/api/checkout`, and Redis/MongoDB connection states via `/api/health`.
