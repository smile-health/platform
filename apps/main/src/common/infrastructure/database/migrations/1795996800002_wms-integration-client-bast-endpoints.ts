/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql, type Kysely } from "kysely"

/**
 * Daftarkan endpoint BAST WMS di integration client "wms" (id 4, WMS_CLIENT_ID di core).
 *
 * Instruksi Pemusnahan (dipulihkan di PR #88) membaca
 * `integration_clients.config.endpoints.create_bast` / `get_bast_detail`; tanpa itu
 * pengiriman BAST ke WMS gagal. Endpoint memakai alamat service internal WMS di cluster
 * (bisa diganti lewat env WMS_INTERNAL_API_URL).
 *
 * Idempotent: kalau client "wms" sudah ada, hanya kunci endpoint BAST yang ditambah
 * (endpoint lain seperti get_roles/sync_asset dibiarkan). Kalau belum ada, dibuat dengan id 4.
 */
const base = (process.env.WMS_INTERNAL_API_URL || "http://smile-health-wms/api/v1").replace(/\/+$/, "")
const bastEndpoints = {
  create_bast: `${base}/bast`,
  get_bast_detail: `${base}/bast`,
}

export async function up(db: Kysely<any>): Promise<void> {
  const existing = await db
    .selectFrom("integration_clients")
    .select(["id", "config"])
    .where("key", "=", "wms")
    .executeTakeFirst()

  if (existing) {
    let config: any = {}
    try {
      config = existing.config ? JSON.parse(existing.config) : {}
    } catch {
      config = {}
    }
    const endpoints = { ...(config.endpoints || {}) }
    for (const [k, v] of Object.entries(bastEndpoints)) {
      if (!endpoints[k]) endpoints[k] = v
    }
    const next = { use_ssl: false, ...config, endpoints }
    await db
      .updateTable("integration_clients")
      .set({ config: JSON.stringify(next), updated_at: sql`NOW()` } as any)
      .where("id", "=", existing.id)
      .execute()
    return
  }

  const idTaken = await db
    .selectFrom("integration_clients")
    .select("id")
    .where("id", "=", 4)
    .executeTakeFirst()

  await db
    .insertInto("integration_clients")
    .values({
      ...(idTaken ? {} : { id: 4 }),
      key: "wms",
      name: "WMS",
      config: JSON.stringify({ endpoints: bastEndpoints, use_ssl: false }),
      created_at: sql`NOW()`,
      updated_at: sql`NOW()`,
    } as any)
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  const existing = await db
    .selectFrom("integration_clients")
    .select(["id", "config"])
    .where("key", "=", "wms")
    .executeTakeFirst()
  if (!existing?.config) return
  let config: any
  try {
    config = JSON.parse(existing.config)
  } catch {
    return
  }
  if (!config?.endpoints) return
  for (const k of Object.keys(bastEndpoints)) delete config.endpoints[k]
  await db
    .updateTable("integration_clients")
    .set({ config: JSON.stringify(config) } as any)
    .where("id", "=", existing.id)
    .execute()
}
