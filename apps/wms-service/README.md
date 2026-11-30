# wms-service

Waste Management System (WMS) backend: Express 5 + Sequelize on MySQL 8,
Node 24. It serves the WMS web module behind `/wms/` (the gateway rewrites
`/wms/x` to `/api/v1/x`).

`apps/wms-encore` (the Encore/Postgres rewrite) stays in the repo as a
rollback option; this service replaces it as the `/wms/` backend.

## Provenance

- Application code: copied without history from the upstream WMS backend,
  branch `prod-pusdatin`, commit `a62f7666`, then synced to branch `dev`,
  commit `bf733ad1` (waste bag cancellation, re-weigh/re-input, SIMRS daily
  aggregate, scan-qr-code hardening, unit tests).
- Database migrations (`db/`): the upstream WMS database-migrations project,
  branch `dev`, commit `2be8fdcf`, plus the SMILE Health additions listed
  below.

SMILE Health changes on top of upstream:

- Token validation and entity lookups call apps/core directly through
  `CORE_API_URL` (`/account/profile`, `/entities/:id`). Without
  `CORE_API_URL` it falls back to the upstream behaviour
  (`SMILE_BE_URL` + `ENDPOINT_VALIDATION_TOKEN`, `/core/entities/:id`).
  See `src/shared/utils/coreApi.ts`.
- On first login the entity is stored before the user, because
  `users.entity_id` has a foreign key to `entities`. Out-of-range core
  coordinates are dropped instead of failing the insert.
- In-app notifications are published to the RabbitMQ queue
  `firebase_notifications` (`src/infrastructure/queue/rabbitmq/publishers/NotificationPublisher.ts`).
  Core's in-app notification worker stores them in the notification
  database, and the web bell/notification page read them from core's
  `/notifications` API. wms-service has no notification database and no
  `/notification` API of its own. Title and message are stored as readable
  text (the resolved translation when the use case has one). Email, WhatsApp
  and push are not implemented and are only logged. Upstream's "mark the
  manual-request notification as read" step is skipped.
- Every call to SMILE (`/core/*`, `/auth/*`, `/wms/*`) goes through
  `smileApiUrl()`, also on the upstream `smileBeHttp` client (which turns an
  upstream 401 into a 401 for the caller).
- RabbitMQ URL is built from `RABBITMQ_HOST/PORT/USERNAME/PASSWORD`
  (`AMQP_SERVER` or a full `amqp://` `RABBITMQ_HOST` still work).
- S3 endpoint from `AWS_ENDPOINT`, else from `MINIO_ENDPOINT`/`MINIO_PORT`,
  with path-style addressing. A failed bucket check at boot only logs a
  warning.
- `DB_PORT` is honoured; a missing `break` in the treatment notification
  switch is fixed.
- Migrations: `20260730120000-normalize_collation_utf8mb4_0900_ai_ci` and
  `20261021120000-normalize_collation_waste_bag_cancellation` move all
  tables to `utf8mb4_0900_ai_ci` (MySQL 8 default). Some early migrations
  use `./db/migrations-sql/...` paths and the soft-delete migration avoids
  MariaDB-only `ADD COLUMN IF NOT EXISTS`.
- Upstream ships three schema changes as manual SQL (`docs/db/*.sql`); here
  they are migrations: `20261130000000-manual_scale_request_add_expired_status`,
  `20261130010000-add_entities_code_index`,
  `20261130020000-add_waste_bag_cancellation_hf_qr_reason_index` (the index
  ones skip when the index already exists).

## Routes added for the WMS web module

The web module (`apps/web/wms-module`) calls a few endpoints that the
upstream backend never had. SMILE Health serves them here:

| Route | How |
|-------|-----|
| `GET/POST /asset-type`, `GET/PUT /asset-type/:id` | Proxy to SMILE core `/asset-types` with the caller's token (core owns asset types). Mapped to `{ id, name, description, minTemperature, maxTemperature, updatedAt, updatedBy }`; `limit` is rounded up to a core page size (10/25/50/100). Writes send name/description only (core links temperatures by threshold id); an update resends core's current classification and thresholds so they are kept. |
| `GET/POST /budget-source`, `GET/PUT /budget-source/:id` | Proxy to SMILE core `/budget-sources`. New ones are not restricted to a program; updates leave program links as they are. |
| `GET /bast/:id` | BAST detail with its disposal items from the WMS `disposal` tables, limited to the caller's entity like the list (super admin sees all). 404 when missing. |
| `GET /dashboard-monitoring/export` | xlsx of the transaction monitoring dashboard, one sheet per chart, same filters as the charts. |

`GET /users/:id`, `GET /entities/:id` and `GET /asset-inventories` are called
by the web module on SMILE core directly (`API_CORE_URL`), not on WMS.

## Environment

All names are in `.env.example`. Required for a normal run:

| Group | Variables |
|-------|-----------|
| HTTP | `PORT`, `NODE_ENV`, `ALLOWED_HOST`, `BASE_URL`, `TIME_ZONE`, `RATE_LIMIT_WINDOW`, `RATE_LIMIT_THRESHOLD` |
| MySQL | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (optional `SQL_BENCHMARK`) |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `EXPIRED_TOKEN`, `REDIS_SCHEDULED_EVENTS_LOCK_*` |
| RabbitMQ | `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD` (or `AMQP_SERVER`), `RABBITMQ_EXCHANGE`, `RABBITMQ_*_QUEUE`, `RABBITMQ_*_ROUTING_KEY` |
| Roles | `ENABLE_SCHEDULERS`, `ENABLE_CONSUMERS` (default true) |
| Storage | `S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT` or `MINIO_ENDPOINT` + `MINIO_PORT` (+ `MINIO_USE_SSL`), `MANIFEST_*` |
| Core | `CORE_API_URL`; `SMILE_BE_URL` (fallback, and still used by `thirdPartyClient.ts` for `/core/*` lookups), `ENDPOINT_VALIDATION_TOKEN`, `SMILE_USERNAME`, `SMILE_PASSWORD` |
| Notifications | `NOTIF_LANG`, `EMAIL_LANG` (in-app notifications use the RabbitMQ settings above) |
| Misc | `IS_ASSET_NEW`, `LIMIT_CRON_INACTIVE_USER`, `LIMIT_CRON_INACTIVE_USER_WASTE_BAG`, `LIMIT_CRON_AUTO_ACK_WASTE_BAG_CANCELLATION`, `SCALE_ASSET_CACHE_TTL`, `PERF_LOG` |

## Development

```bash
pnpm install                         # from the repo root
cd apps/wms-service
cp .env.example .env                 # fill in
pnpm dev                             # tsx + nodemon
pnpm lint                            # tsc --noEmit
pnpm test                            # node:test via tsx
pnpm build && pnpm start             # dist/ + pm2-runtime
```

## Migrations

Migrations use sequelize-cli with the same `DB_*` variables as the app
(`db/config/config.js`, environment picked by `NODE_ENV`):

```bash
pnpm run db:migrate:status           # sequelize-cli db:migrate:status
pnpm run db:migrate                  # sequelize-cli db:migrate
pnpm run db:rollback                 # undo the last one
```

The Docker image contains the CLI, so a migration job can run
`pnpm run db:migrate` from `/app/apps/wms-service`.

## Docker

```bash
docker build -f apps/wms-service/Dockerfile .   # from the repo root
```

The image is built with `turbo prune @smile/smile-wms` and listens on 3000.
