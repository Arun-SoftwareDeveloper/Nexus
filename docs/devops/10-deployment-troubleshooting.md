# 10 – Deployment Troubleshooting Runbook

## 1. `next build` Fails on Windows with `EPERM: operation not permitted, open '...\.next\trace'`

- **Cause:** A running `next dev` process holds a file lock on `.next\trace`.
- **Fix:** Stop running `next dev` processes before running `npm run build`:
  ```powershell
  Get-Process node | Stop-Process -Force
  npm run build
  ```

## 2. `docker compose` Fails with `failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine`

- **Cause:** Docker Desktop daemon is not started.
- **Fix:** Launch **Docker Desktop**, wait until the engine status shows **Running**, then run:
  ```bash
  docker compose up --build -d
  ```

## 3. `kubectl apply` Fails with `connection refused`

- **Cause:** No Kubernetes cluster is running or `KUBECONFIG` context is unset.
- **Fix:** Enable Kubernetes in Docker Desktop (**Settings → Kubernetes → Enable Kubernetes**) or start `kind` / `minikube`, then verify:
  ```bash
  kubectl cluster-info
  kubectl apply -k k8s/overlays/dev
  ```

## 4. Port 3000 Conflict on Local Machine

- **Cause:** Another local service is bound to port `3000`.
- **Fix:** Either stop the conflicting process or start Storefront on an alternate port (e.g. `npx next start -p 3002`).

## 5. Parallel Vitest Runs Causing `catalogue-scale-20k.test.ts` Count Mismatch

- **Cause:** Test files running concurrently share the same MongoDB database (`nexus_ecommerce`) and clear `ProductModel` during setup/teardown.
- **Fix:** Run Vitest sequentially when executing the full suite against a shared local MongoDB instance:
  ```bash
  npx vitest run --no-file-parallelism
  ```
