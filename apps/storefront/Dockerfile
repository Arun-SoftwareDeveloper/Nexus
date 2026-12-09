
# ==========================================
# BASE STAGE
# ==========================================
FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat

WORKDIR /app


# ==========================================
# STAGE 1: DEPENDENCIES
# ==========================================
FROM base AS deps

COPY package.json turbo.json package-lock.json ./

COPY apps/storefront/package.json ./apps/storefront/

COPY packages/types/package.json ./packages/types/
COPY packages/validators/package.json ./packages/validators/
COPY packages/config/package.json ./packages/config/
COPY packages/auth-utils/package.json ./packages/auth-utils/
COPY packages/cache/package.json ./packages/cache/
COPY packages/db/package.json ./packages/db/
COPY packages/services/package.json ./packages/services/
COPY packages/queue/package.json ./packages/queue/
COPY packages/email/package.json ./packages/email/

RUN npm ci


# ==========================================
# STAGE 2: BUILD APPLICATION
# ==========================================
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules

COPY . .

ENV NODE_ENV=production

RUN npm run build -- --filter=@nexus/storefront


# ==========================================
# STAGE 3: PRODUCTION RUNNER
# ==========================================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create non-root user
RUN addgroup --system --gid 1001 nodejs

RUN adduser --system --uid 1001 nextjs

# Copy public assets
COPY --from=builder /app/apps/storefront/public ./apps/storefront/public

# Copy standalone output
COPY --from=builder --chown=nextjs:nodejs \
    /app/apps/storefront/.next/standalone ./

# Copy static assets
COPY --from=builder --chown=nextjs:nodejs \
    /app/apps/storefront/.next/static \
    ./apps/storefront/.next/static

# Switch to non-root user
USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

# Start Next.js production server
CMD ["node", "apps/storefront/server.js"]
