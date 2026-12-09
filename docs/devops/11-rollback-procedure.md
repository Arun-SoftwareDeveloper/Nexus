# 11 – Rollback Procedure

## 1. Kubernetes Deployment Rollback

If a new deployment in `nexus-dev` fails readiness checks or introduces regressions:

```bash
# Inspect rollout history
kubectl rollout history deployment/nexus-storefront -n nexus-dev
kubectl rollout history deployment/nexus-admin -n nexus-dev

# Roll back to the previous healthy ReplicaSet
kubectl rollout undo deployment/nexus-storefront -n nexus-dev
kubectl rollout undo deployment/nexus-admin -n nexus-dev

# Watch recovery
kubectl rollout status deployment/nexus-storefront -n nexus-dev
kubectl rollout status deployment/nexus-admin -n nexus-dev
```

## 2. Docker Compose Rollback

Pin the previous known-good GHCR image tag in `docker-compose.yml` or re-run `docker compose up -d` from the previous Git commit:

```bash
git checkout <previous-good-commit>
docker compose up --build -d
```

## 3. GitHub Actions Image Pinning

`docker-build.yml` tags every build with both `:latest` and `:${{ github.sha }}`. Always prefer deploying an immutable `:${{ github.sha }}` tag in production/staging so rollbacks are deterministic.
