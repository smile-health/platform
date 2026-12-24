import { Kysely, sql } from "kysely"
import { Database } from "../types/index.js"

// Seeder 1736151928434 mengisi id 9 = Konsumsi dan id 10 = Pembatalan Pembuangan, sedangkan
// TRANSACTION_TYPE, seeder sequence, dan pipeline dashboard memakai 9 = CANCEL_DISCARD dan
// 10 = CONSUMPTION. Akibatnya konsumsi/distribusi akhir menambah stok dan pembatalan pembuangan
// menguranginya. Database yang id-nya sudah benar tidak disentuh.
//
// Migration ini tidak mengubah stok maupun change_qty transaksi yang telanjur salah arah.
const CANCEL_DISCARD = 9
const CONSUMPTION = 10

export async function up(db: Kysely<Database>): Promise<void> {
  await db.transaction().execute(async (trx) => {
    const types = await trx
      .selectFrom("ws_transaction_types")
      .select(["id", "title", "title_en", "change_type", "enable"])
      .where("id", "in", [CANCEL_DISCARD, CONSUMPTION])
      .execute()
    const at9 = types.find((t) => Number(t.id) === CANCEL_DISCARD)
    const at10 = types.find((t) => Number(t.id) === CONSUMPTION)
    if (
      at9?.title_en !== "Consumption" ||
      at10?.title_en !== "Cancellation of Discard"
    ) {
      return
    }

    // `sequence` tidak ditukar karena sudah diisi menurut id yang benar.
    for (const [id, source] of [
      [CANCEL_DISCARD, at10],
      [CONSUMPTION, at9],
    ] as const) {
      await trx
        .updateTable("ws_transaction_types")
        .set({
          title: source.title,
          title_en: source.title_en,
          change_type: source.change_type,
          enable: source.enable,
        })
        .where("id", "=", id)
        .execute()
    }

    // Konsumsi dari seeder tersimpan sebagai 9 tanpa alasan. Pembatalan pembuangan yang dibuat
    // aplikasi selalu punya alasan, jadi tetap 9.
    await sql`
      update ws_transactions
      set transaction_type_id = ${CONSUMPTION}
      where transaction_type_id = ${CANCEL_DISCARD}
        and transaction_reason_id is null
    `.execute(trx)

    // Alasan pembatalan pembuangan milik program lain ikut tersimpan di 10.
    await sql`
      update ws_transaction_reasons
      set transaction_type_id = ${CANCEL_DISCARD}
      where transaction_type_id = ${CONSUMPTION}
    `.execute(trx)
  })
}

export async function down(): Promise<void> {
  // Tidak dikembalikan: keadaan lama membuat arah stok terbalik.
}
