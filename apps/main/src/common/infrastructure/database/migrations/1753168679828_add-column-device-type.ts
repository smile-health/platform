/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql, type Kysely } from "kysely"

export async function up(db: Kysely<any>): Promise<void> {
  // Migration pembuat ws_disposal_shipments (1753044561589) dihapus di
  // 0bed7082b. Di DB baru tabelnya belum ada di titik ini; tabel beserta kolom
  // device_type dibuat oleh 1795996800001_restore-disposal-wms-tables.
  const { rows } = await sql<{ total: number }>`
    SELECT COUNT(*) AS total
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ws_disposal_shipments'
  `.execute(db)
  if (Number(rows[0]?.total ?? 0) === 0) return

  await db.schema
    .alterTable("ws_disposal_shipments")
    .addColumn("device_type", "smallint")
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("ws_disposal_shipments").dropColumn("device_type").execute()
}
