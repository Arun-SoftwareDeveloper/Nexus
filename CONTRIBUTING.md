# Contributing to NEXUS E-Commerce

## Local Setup
1. Install Node.js `>=20.0.0` and MongoDB `7.0` (or run `docker compose up -d mongodb redis`).
2. Copy `.env.example` to `.env`, `apps/storefront/.env.local`, and `apps/admin/.env.local`, filling in required secrets.
3. Install dependencies: `npm ci`.
4. Run unit tests: `npm test`.
5. Start Storefront (`3000`) and Admin (`3001`): `npm run dev`.

## Pull Request Rules
- Never commit `.env`, `.env.local`, API keys, or Kubernetes `Secret` manifests with real values.
- Ensure `npm test` and `npm run build` pass before pushing.
