# 05 — GitHub, CI/CD, Domain & Security Documentation

- **GitHub Status:** Local Git initialized on branch `master`; no remote configured (`git remote -v` empty); `gh` CLI not installed.
- **CI/CD Workflows (`.github/workflows/`):**
  - `ci.yml`: Runs `npm ci`, `npm test`, `npm run build` on PRs and pushes to `main`/`master`/`develop`.
  - `docker-build.yml`: Builds and pushes `nexus-storefront` and `nexus-admin` images to `ghcr.io` tagged with `sha-<short>` and `dev` using `GITHUB_TOKEN` (`packages: write`).
  - `deploy-dev.yml`: Applies `k8s/overlays/dev` via `kubectl` using `secrets.KUBECONFIG_B64` and verifies `kubectl rollout status`.
  - `security-scan.yml`: Runs `npm audit --audit-level=high` weekly and on push/PR.
- **Free Development Domain & HTTPS:** Configured `nip.io` hosts (`nexus-dev.127.0.0.1.nip.io` and `nexus-admin-dev.127.0.0.1.nip.io`) for local Ingress testing; for public internet deployment, use provider-generated HTTPS subdomains (e.g., Render/Railway/Fly.io/Cloudflare Tunnel) or `<PUBLIC_IP>.nip.io` with cert-manager Let's Encrypt.
- **Rollback:**
  ```bash
  kubectl rollout history deployment/nexus-storefront -n nexus-dev
  kubectl rollout undo deployment/nexus-storefront -n nexus-dev
  kubectl rollout undo deployment/nexus-admin -n nexus-dev
  ```
