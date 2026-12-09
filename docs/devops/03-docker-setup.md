# 03 — Docker Setup

- **Multi-stage Dockerfiles:** `apps/storefront/Dockerfile` and `apps/admin/Dockerfile` (`node:20-alpine`, `npm ci`, `turbo build`, standalone output, non-root `nextjs:nodejs` user UID `1001`, built-in `HEALTHCHECK` against `/api/health`).
- **Docker Compose (`docker-compose.yml`):** Defines `mongodb` (`127.0.0.1:27017`), `redis` (`127.0.0.1:6379`), `storefront` (`3000`), and `admin` (`3001`) on internal `nexus-internal` bridge network with persistent volumes `mongo_data` and `redis_data`.
- **Execution Status:** Configurations are complete and verified against Next.js `output: 'standalone'`. Live `docker compose build` / `up` is **BLOCKED** until Docker Desktop Linux Engine is started on the host.
