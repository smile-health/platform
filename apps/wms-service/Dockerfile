# Build from the repo root:  docker build -f apps/wms-service/Dockerfile .

# Stage 1: prune the monorepo to only what wms-service needs
FROM node:24-alpine AS pruner
RUN npm install -g turbo@2.11.11
WORKDIR /app
COPY . .
RUN turbo prune @smile/smile-wms --docker

# Stage 2: install deps + build using the pruned workspace
FROM node:24-alpine

# Upstream WMS: Node 20+ tries each IP (Happy Eyeballs) for only 250ms; raise it
# to 2s so outbound calls on slow/IPv4-only paths do not fail with ETIMEDOUT.
ENV NODE_OPTIONS="--network-family-autoselection-attempt-timeout=2000"

RUN apk add --no-cache jq && \
    npm install -g pm2@5.4.2 pnpm@12.20.0

# Non-root user
RUN addgroup -S appuser && adduser -S -G appuser appuser
WORKDIR /app
RUN chown appuser:appuser /app
USER appuser

# Pruned lockfile + package.json skeleton first for better layer caching
COPY --chown=appuser:appuser --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile=false

# Pruned full source
COPY --chown=appuser:appuser --from=pruner /app/out/full/ .

WORKDIR /app/apps/wms-service

RUN pnpm run build && \
    cp -r src/translations dist/translations

EXPOSE 3000

# Migrations run from the same image: `pnpm run db:migrate`
CMD ["pnpm", "start"]
