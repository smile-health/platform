FROM node:26-alpine AS base

FROM base AS builder
RUN apk update && apk add --no-cache libc6-compat jq python3 make g++ && rm -rf /var/cache/apk/*
RUN npm install -g pnpm@12.20.0 turbo@2.11.11

# NEXT_PUBLIC_* vars are inlined at build time by Next.js. They MUST be present
# here (as ARG) so the image bakes the correct values. Values are supplied via
# --build-arg from GitHub secrets (see build-deploy.yml) — never hardcode them
# in this file. If a value is missing, the build fails loudly rather than
# shipping an image with empty config.
ARG NEXT_PUBLIC_FIREBASE_DATABASE_URL
ARG NEXT_PUBLIC_FIREBASE_API_KEY
ARG NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ARG NEXT_PUBLIC_FIREBASE_PROJECT_ID
ARG NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ARG NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ARG NEXT_PUBLIC_FIREBASE_APP_ID
ARG NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
ARG NEXT_PUBLIC_FIREBASE_VAPID_KEY
ARG NEXT_PUBLIC_URL_FE_SMILE
# API_BASE_URL is read through next.config.js `env:` block, so Next.js inlines
# it into the client bundle at build time — runtime `kubectl set env` does NOT
# reach browser code. Same treatment as the NEXT_PUBLIC_* vars above.
ARG API_BASE_URL
# WMS_API_URL is used by apps/web/wms-module (lib/axios.ts baseURL +
# redux/actions/auth.ts `${WMS_API_URL}/set-auth`). It also goes through the
# next.config.js `env:` block, so it is inlined at build time and needs the
# same ARG/ENV + build-arg treatment.
ARG WMS_API_URL
# WMS_STORAGE_PREFIX prefixes the localStorage key wms-module stores the
# logged-in user under (utils/storage/user.ts). Missing this bakes
# `undefined` into that key at write time, silently breaking every WMS
# permission check and the header profile name with no visible error.
ARG WMS_STORAGE_PREFIX
# GROWTHBOOK_API_HOST / GROWTHBOOK_CLIENT_KEY are read by packages/ui/src/lib/growthbook.ts
# and apps/web/wms-module/lib/growthbook.ts through the next.config.js `env:`
# block, so they are inlined at build time. Without them every
# useFeatureIsOn() is false and all flag-gated menus stay hidden. Values come
# from GitHub repo variables (not secrets: the client key is public by design).
ARG GROWTHBOOK_API_HOST
ARG GROWTHBOOK_CLIENT_KEY
# GEOJSON_MAPS_URL is read by pages/api/geomaps/[map].js through the
# next.config.js `env:` block, so Next.js inlines it at build time (runtime
# env does not reach the API route). Without it every map request returns 500
# and the map-based dashboards (inventory overview, stock, ...) crash.
ARG GEOJSON_MAPS_URL

ENV NEXT_PUBLIC_FIREBASE_DATABASE_URL=$NEXT_PUBLIC_FIREBASE_DATABASE_URL \
    NEXT_PUBLIC_FIREBASE_API_KEY=$NEXT_PUBLIC_FIREBASE_API_KEY \
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN \
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=$NEXT_PUBLIC_FIREBASE_PROJECT_ID \
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET \
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID \
    NEXT_PUBLIC_FIREBASE_APP_ID=$NEXT_PUBLIC_FIREBASE_APP_ID \
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=$NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID \
    NEXT_PUBLIC_FIREBASE_VAPID_KEY=$NEXT_PUBLIC_FIREBASE_VAPID_KEY \
    NEXT_PUBLIC_URL_FE_SMILE=$NEXT_PUBLIC_URL_FE_SMILE \
    API_BASE_URL=$API_BASE_URL \
    WMS_API_URL=$WMS_API_URL \
    WMS_STORAGE_PREFIX=$WMS_STORAGE_PREFIX \
    GROWTHBOOK_API_HOST=$GROWTHBOOK_API_HOST \
    GROWTHBOOK_CLIENT_KEY=$GROWTHBOOK_CLIENT_KEY \
    GEOJSON_MAPS_URL=$GEOJSON_MAPS_URL

WORKDIR /app
COPY . .

# Fix all @smile-health/lib references to use workspace:* so pnpm resolves locally
RUN find . -name package.json -not -path '*/node_modules/*' -exec sh -c \
    'jq "if .dependencies[\"@smile-health/lib\"] then .dependencies[\"@smile-health/lib\"] = \"workspace:*\" else . end" "$1" > /tmp/pkg.json && mv /tmp/pkg.json "$1"' _ {} \;


# Install all workspace deps
RUN pnpm install --frozen-lockfile=false

# Build only the web app
ENV TURBO_API=http://dev.badr.co.id:12000
ENV TURBO_TEAM=web
RUN npx turbo build --filter=web

FROM base AS runner
WORKDIR /app

RUN apk update && apk add --no-cache jq && rm -rf /var/cache/apk/*
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
USER nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public

CMD node apps/web/server.js