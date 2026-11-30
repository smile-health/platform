/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql, type Kysely } from "kysely"

/**
 * Entitas yang ter-assign ke program WMS (workspace app_type = "waste_management") wajib punya
 * integration_associations (type "entity", client WMS id 4). Asosiasi ini dipakai Instruksi
 * Pemusnahan di main untuk mengirim BAST ke WMS (getClientByEntityId).
 *
 * Di SMILE Health workspace WMS ber-id 1 (seeder), sedangkan kode memakai WMS_PROGRAM_ID = 999,
 * sehingga asosiasi tidak pernah dibuat saat entitas di-assign lewat UI. Migration ini mencari
 * workspace WMS lewat app_type, jadi aman untuk kedua id. Idempotent (unique type/internal_id/client_id).
 *
 * Catatan: update entitas lewat API core men-soft-delete asosiasi ini; migration hanya memulihkan
 * kondisi saat deploy, jadi perbaikan permanennya ada di updateEntity (lihat deskripsi PR).
 */
const WMS_CLIENT_ID = 4

export async function up(db: Kysely<any>): Promise<void> {
  const client = await db
    .selectFrom("integration_clients")
    .select("id")
    .where("id", "=", WMS_CLIENT_ID)
    .executeTakeFirst()
  if (!client) return

  const rows = await db
    .selectFrom("entity_workspaces as ew")
    .innerJoin("workspaces as w", "w.id", "ew.workspace_id")
    .select("ew.entity_id")
    .where("w.app_type", "=", "waste_management")
    .where("ew.deleted_at", "is", null)
    .execute()
  const ids = [...new Set(rows.map((r: any) => Number(r.entity_id)))]
  if (ids.length === 0) return

  // Asosiasi yang ter-soft-delete (updateEntity core memanggil upsertAssociation tanpa client,
  // yang men-soft-delete semua asosiasi entitas) dihidupkan lagi.
  await db
    .updateTable("integration_associations")
    .set({ deleted_at: null, updated_at: sql`NOW()` } as any)
    .where("type", "=", "entity")
    .where("client_id", "=", WMS_CLIENT_ID)
    .where("internal_id", "in", ids)
    .where("deleted_at", "is not", null)
    .execute()

  const existing = await db
    .selectFrom("integration_associations")
    .select("internal_id")
    .where("type", "=", "entity")
    .where("client_id", "=", WMS_CLIENT_ID)
    .where("internal_id", "in", ids)
    .execute()
  const have = new Set(existing.map((r: any) => Number(r.internal_id)))
  const missing = ids.filter((id) => !have.has(id))
  if (missing.length === 0) return

  await db
    .insertInto("integration_associations")
    .values(
      missing.map((id) => ({
        type: "entity",
        internal_id: id,
        client_id: WMS_CLIENT_ID,
        metadata: JSON.stringify({}),
        created_at: sql`NOW()`,
        updated_at: sql`NOW()`,
      }))
    )
    .ignore()
    .execute()
}

export async function down(): Promise<void> {
  // Tidak dihapus: asosiasi bisa saja sudah dipakai instruksi pemusnahan.
}
