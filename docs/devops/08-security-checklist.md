# 08 – DevOps & Container Security Checklist

## 1. Secrets Hygiene

- [x] `.env`, `.env.local`, `.env.*.local` are excluded in `.gitignore` and `.dockerignore`.
- [x] `k8s/base/secret.example.yaml` contains placeholder values only; real secrets must be injected out-of-band via `kubectl create secret` or an external secrets operator.
- [x] No hardcoded API keys, JWT secrets, Razorpay keys, or MongoDB URIs in `Dockerfile`, `docker-compose.yml`, or `.github/workflows/*.yml`.

## 2. Container & Runtime Hardening

- [x] Multi-stage Dockerfiles (`apps/storefront/Dockerfile`, `apps/admin/Dockerfile`) use `node:20-alpine` and Next.js `output: 'standalone'` to minimize runtime image footprint and exclude build-time devDependencies.
- [x] Both containers run as non-root user `nextjs` (`UID 1001`, `GID 1001`).
- [x] Both Dockerfiles define `HEALTHCHECK` probes targeting `/api/health`.
- [x] `docker-compose.yml` isolates services on an internal bridge network (`nexus-internal`) and binds MongoDB (`27017`) and Redis (`6379`) for local dev only; production Kubernetes manifests keep database/cache internal without public Ingress exposure.

## 3. Kubernetes Security

- [x] Dedicated namespace `nexus-dev` (`k8s/base/namespace.yaml`).
- [x] `resources.requests` and `resources.limits` set on `storefront` and `admin` Deployments to prevent noisy-neighbor resource exhaustion.
- [x] `readinessProbe` and `livenessProbe` configured on `/api/health`.

## 4. CI/CD Security

- [x] Minimal `permissions:` blocks declared on every GitHub Actions workflow.
- [x] Automated `security-scan.yml` workflow configured for `npm audit` and Trivy scanning.
