# 02 — Application Startup & Build Report

## Environment & Service Status (Observed)
| Component | Status | Evidence |
| :--- | :--- | :--- |
| **MongoDB (`27017`)** | **RUNNING** | `Get-NetTCPConnection` confirmed `27017 Listen`. Live DB contains `20,500` products (`GET /api/products` returned `meta.total: 20500`). |
| **Redis (`6379`)** | **NOT RUNNING** | Port `6379` not listening. `@nexus/cache` gracefully falls back to L1 in-memory `Map` cache (`MAX_MEMORY_CACHE_ITEMS = 2000`). |
| **Storefront (`3000`)** | **PORT OCCUPIED** | Port `3000` is occupied on host by an unrelated Vite app (`/@vite/client`). Started `@nexus/storefront` cleanly on port `3002` (`Next.js 15.5.29`, ready in `3.5s`). |
| **Admin Console (`3001`)** | **RUNNING** | Started via `npm run dev:admin`; listening on `3001`. |

## Production Build (`npm run build`)
- **Status:** **FAIL** (`@nexus/services#build` exited with code `2`)
- **Successful Packages (8/9 before failure):** `@nexus/config`, `@nexus/types`, `@nexus/validators`, `@nexus/cache`, `@nexus/email`, `@nexus/queue`, `@nexus/auth-utils`, `@nexus/db`.
- **Blocking TypeScript Errors in `packages/services`:**
  1. `src/modules/admin-approval.service.ts(308,7)`: `TS2304: Cannot find name 'CourierSwitchRequestModel'`.
  2. `src/modules/campaign-orchestrator.service.ts`: `.lean()` union type errors (`snapshotData`, `_id`, `name`, `tenantId`, `channel`, `status`), `EmailService.sendDirect` missing, implicit `any` on `err`.
  3. `src/modules/tenant.service.ts`: `.lean()` union type errors (`name`, `modules`, `type`, `status`, `subscriptionTier`, `branding`, `features`).
  4. `src/modules/virtual-try-on/identityComposite.service.ts(583,43)`: `TS2353: 'contrast' does not exist in sharp modulate() options`.

## Lint (`npm run lint`)
- **Status:** **FAIL** (`@nexus/storefront#lint`, `@nexus/admin#lint` exited with code `1`).
- **Root Cause:** No `.eslintrc.json` / `eslint.config.*` committed, causing `next lint` to prompt interactively and fail in non-interactive/CI runs.

## Unit Tests (`npm test` / `vitest run`)
- **Status:** **FAIL** (`17 passed | 1 failed (18 files)`, `191 passed | 4 failed (195 tests)`).
- **Failure:** `tests/unit/virtual-try-on.test.ts` (4 tests) failed in `IdentityCompositeService.buildFaceSafeGarmentComposite()` with `sharp: Input buffer contains unsupported image format` on synthetic test buffers.
