# 01 — Infrastructure Inventory

- **Apps:** `apps/storefront` (Next.js 15, port `3000`, standalone output), `apps/admin` (Next.js 15, port `3001`, standalone output).
- **Shared Packages:** `@nexus/config`, `@nexus/types`, `@nexus/validators`, `@nexus/auth-utils`, `@nexus/cache`, `@nexus/db`, `@nexus/email`, `@nexus/queue`, `@nexus/services`.
- **Database:** MongoDB `7.0` (`nexus_ecommerce`, port `27017` listening locally).
- **Cache:** Redis `7.2` (optional in local dev via L1 in-memory fallback; enabled in `docker-compose.yml` and Kubernetes).
- **Tooling Detected on Host:** `Node.js` (`C:\nvm4w\nodejs\node.exe`), `npm`, `docker.exe`, `kubectl.exe` (`docker-desktop` context). Docker Desktop engine is currently stopped; `gh` CLI is not installed; no `git remote` is configured yet.
