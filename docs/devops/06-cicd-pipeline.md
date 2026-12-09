# 06 – CI/CD Pipeline Architecture (GitHub Actions & GHCR)

## 1. Workflow Inventory

All GitHub Actions workflows live in `.github/workflows/`:

| Workflow File | Trigger | Purpose |
|---|---|---|
| `ci.yml` | `push` / `pull_request` on `master`, `main`, `develop` | Installs dependencies (`npm ci`), runs `npm run lint`, `npm run build`, and `npm test` (Vitest) |
| `docker-build.yml` | `push` to `master` / `main` or `workflow_dispatch` | Builds multi-stage Docker images for `storefront` and `admin`, pushes to `ghcr.io/<owner>/nexus-storefront` and `ghcr.io/<owner>/nexus-admin` |
| `deploy-dev.yml` | After `docker-build.yml` completes or `workflow_dispatch` | Applies Kustomize manifests (`k8s/overlays/dev`) to the target Kubernetes cluster via `KUBECONFIG` secret |
| `security-scan.yml` | `push` / `pull_request` + weekly cron | Runs `npm audit --audit-level=high` and Trivy filesystem/image vulnerability scans |

## 2. Permissions & Least Privilege

- `ci.yml`: `contents: read`
- `docker-build.yml`: `contents: read`, `packages: write` (for GHCR push using `GITHUB_TOKEN`)
- `deploy-dev.yml`: `contents: read`
- `security-scan.yml`: `contents: read`, `security-events: write`

## 3. Required GitHub Repository Secrets

Before `deploy-dev.yml` can deploy to a remote cluster, configure the following in **GitHub Repository Settings → Secrets and variables → Actions**:

| Secret | Used By | Description |
|---|---|---|
| `GITHUB_TOKEN` | `docker-build.yml` | Automatically provided by GitHub Actions for GHCR login |
| `KUBECONFIG` | `deploy-dev.yml` | Base64-encoded kubeconfig for the target dev Kubernetes cluster |

## 4. Current Execution Status

- **Workflow files created:** Yes (`.github/workflows/ci.yml`, `docker-build.yml`, `deploy-dev.yml`, `security-scan.yml`)
- **Live GitHub Actions execution:** **BLOCKED** — local Git repository (`master`) does not yet have a GitHub `origin` remote configured or pushed.
