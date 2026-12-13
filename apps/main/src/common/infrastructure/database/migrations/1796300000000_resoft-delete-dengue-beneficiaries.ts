import { Kysely } from "kysely"
import { Database } from "../types/index.js"

// Program Dengue hanya satu (key `dengue`). `dengue_beneficiaries` sudah dipensiunkan di
// 1787000000004, tetapi hidup lagi waktu seeder master prod (1796150000000) dijalankan,
// sehingga daftar program menampilkan Dengue dua kali. Matikan lagi beserta assignment user-nya.
const KEY = "dengue_beneficiaries"

export async function up(db: Kysely<Database>): Promise<void> {
  const now = new Date()
  const ids = (
    await db.selectFrom("workspaces").select("id").where("key", "=", KEY).execute()
  ).map((w) => w.id)
  if (!ids.length) return
  await db
    .updateTable("user_workspaces")
    .set({ deleted_at: now })
    .where("workspace_id", "in", ids)
    .where("deleted_at", "is", null)
    .execute()
  await db
    .updateTable("workspaces")
    .set({ deleted_at: now })
    .where("id", "in", ids)
    .where("deleted_at", "is", null)
    .execute()
}

export async function down(): Promise<void> {
  // Tidak dikembalikan: program ini memang sudah pensiun.
}
