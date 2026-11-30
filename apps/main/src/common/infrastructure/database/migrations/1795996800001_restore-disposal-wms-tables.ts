/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql, type Kysely } from "kysely"
import { addAuditColumns, addTimestampColumns } from "../helper.js"

/**
 * Pulihkan skema Pemusnahan (Disposal Instruction, Disposal Shipment, Self
 * Disposal, Disposal Methods) yang migration-nya dihapus di 0bed7082b.
 *
 * Idempotent: aman dijalankan di DB yang tabel/kolomnya masih ada (dev, karena
 * manual-drop-disposal-eventreport-tables.sql tidak dijalankan otomatis) maupun
 * di DB baru. Setiap tabel dibuat dengan IF NOT EXISTS, kolom/index hanya
 * ditambah kalau belum ada, dan seed hanya mengisi id yang belum ada.
 *
 * Menggantikan migration lama berikut (sengaja tidak dikembalikan):
 * 1750056890000, 1750390294504, 1753044561589, 1753700288395, 1753710510726,
 * 1753713234277, 1757478524444.
 */

const columnExists = async (
  db: Kysely<any>,
  table: string,
  column: string
): Promise<boolean> => {
  const { rows } = await sql<{ total: number }>`
    SELECT COUNT(*) AS total
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = ${table}
      AND COLUMN_NAME = ${column}
  `.execute(db)
  return Number(rows[0]?.total ?? 0) > 0
}

const indexExists = async (
  db: Kysely<any>,
  table: string,
  index: string
): Promise<boolean> => {
  const { rows } = await sql<{ total: number }>`
    SELECT COUNT(*) AS total
    FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = ${table}
      AND INDEX_NAME = ${index}
  `.execute(db)
  return Number(rows[0]?.total ?? 0) > 0
}

const addColumnIfMissing = async (
  db: Kysely<any>,
  table: string,
  column: string,
  definition: string
) => {
  if (await columnExists(db, table, column)) return
  await sql
    .raw(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`)
    .execute(db)
}

const addIndexIfMissing = async (
  db: Kysely<any>,
  table: string,
  index: string,
  columns: string[]
) => {
  if (await indexExists(db, table, index)) return
  await db.schema.createIndex(index).on(table).columns(columns).execute()
}

export async function up(db: Kysely<any>): Promise<void> {
  // Instruksi pemusnahan (dulu 1750056890000 + 1757478524444)
  await db.schema
    .createTable("ws_disposal_instruction_types")
    .ifNotExists()
    .addColumn("id", "integer", (col) =>
      col.autoIncrement().primaryKey().unsigned()
    )
    .addColumn("title", "varchar(255)", (col) => col.notNull())
    .$call(addAuditColumns)
    .$call(addTimestampColumns)
    .execute()

  await db.schema
    .createTable("ws_disposal_instructions")
    .ifNotExists()
    .addColumn("id", "bigint", (col) =>
      col.autoIncrement().primaryKey().unsigned()
    )
    .addColumn("entity_id", "bigint", (col) => col.notNull())
    .addColumn("activity_id", "bigint", (col) => col.notNull())
    .addColumn("disposal_instruction_type_id", "integer")
    .addColumn("device_type", "integer")
    .addColumn("report_number", "varchar(255)", (col) => col.unique())
    .addColumn("item_count", "integer")
    .addColumn("status", "integer")
    .$call(addTimestampColumns)
    .$call(addAuditColumns)
    .execute()

  await db.schema
    .createTable("ws_disposal_instruction_comments")
    .ifNotExists()
    .addColumn("id", "bigint", (col) =>
      col.autoIncrement().primaryKey().unsigned()
    )
    .addColumn("disposal_instruction_id", "bigint", (col) => col.notNull())
    .addColumn("comment", "text")
    .addColumn("status", "integer")
    .addColumn("user_id", "bigint")
    .$call(addTimestampColumns)
    .execute()

  // Pengiriman pemusnahan (dulu 1753044561589 + kolom device_type 1753168679828)
  await db.schema
    .createTable("ws_disposal_shipments")
    .ifNotExists()
    .addColumn("id", "bigint", (col) => col.primaryKey().autoIncrement())
    .addColumn("activity_id", "bigint", (col) => col.notNull())
    .addColumn("customer_id", "bigint", (col) => col.notNull())
    .addColumn("vendor_id", "bigint", (col) => col.notNull())
    .addColumn("status", "smallint", (col) => col.notNull())
    .addColumn("type", "smallint", (col) => col.notNull())
    .addColumn("no_document", "varchar(255)")
    .addColumn("comments", "text")
    .addColumn("shipped_at", "datetime")
    .addColumn("fulfilled_at", "datetime")
    .addColumn("cancelled_at", "datetime")
    .addColumn("created_by", "bigint", (col) => col.notNull())
    .addColumn("updated_by", "bigint")
    .addColumn("device_type", "smallint")
    .$call(addTimestampColumns)
    .execute()
  await addColumnIfMissing(
    db,
    "ws_disposal_shipments",
    "device_type",
    "SMALLINT NULL"
  )

  await db.schema
    .createTable("ws_disposal_shipment_items")
    .ifNotExists()
    .addColumn("id", "bigint", (col) => col.primaryKey().autoIncrement())
    .addColumn("disposal_shipment_id", "bigint", (col) =>
      col.notNull().references("ws_disposal_shipments.id")
    )
    .addColumn("material_id", "bigint", (col) => col.notNull())
    .addColumn("qty", "double precision", (col) => col.notNull())
    .addColumn("confirmed_qty", "double precision")
    .addColumn("notes", "text")
    .addColumn("created_by", "bigint", (col) => col.notNull())
    .$call(addTimestampColumns)
    .execute()

  await db.schema
    .createTable("ws_disposal_shipment_stocks")
    .ifNotExists()
    .addColumn("id", "bigint", (col) => col.primaryKey().autoIncrement())
    .addColumn("disposal_shipment_item_id", "bigint", (col) =>
      col.notNull().references("ws_disposal_shipment_items.id")
    )
    .addColumn("stock_id", "bigint", (col) => col.notNull())
    .addColumn("batch_id", "bigint")
    .addColumn("activity_id", "bigint")
    .addColumn("stock_qty", "double precision")
    .addColumn("received_qty", "double precision")
    .addColumn("discard_qty", "double precision")
    .addColumn("transaction_reason_id", "integer")
    .addColumn("created_by", "bigint", (col) => col.notNull())
    .$call(addTimestampColumns)
    .execute()

  await db.schema
    .createTable("ws_disposal_shipment_comments")
    .ifNotExists()
    .addColumn("id", "bigint", (col) => col.primaryKey().autoIncrement())
    .addColumn("disposal_shipment_id", "bigint", (col) =>
      col.notNull().references("ws_disposal_shipments.id")
    )
    .addColumn("comment", "text")
    .addColumn("status", "smallint")
    .addColumn("user_id", "bigint", (col) => col.notNull())
    .$call(addTimestampColumns)
    .execute()

  // Index yang juga didaftarkan 1759378807535 (dibuat kalau belum ada)
  await addIndexIfMissing(
    db,
    "ws_disposal_shipments",
    "ws_disposal_shipments_activity_id",
    ["activity_id"]
  )
  await addIndexIfMissing(
    db,
    "ws_disposal_shipment_items",
    "ws_disposal_shipment_items_disposal_shipment_id",
    ["disposal_shipment_id"]
  )
  await addIndexIfMissing(
    db,
    "ws_disposal_shipment_stocks",
    "ws_disposal_shipment_stocks_disposal_shipment_item_id",
    ["disposal_shipment_item_id"]
  )
  await addIndexIfMissing(
    db,
    "ws_disposal_shipment_comments",
    "ws_disposal_shipment_comments_disposal_shipment_id",
    ["disposal_shipment_id"]
  )

  // Kolom tambahan di tabel bawaan 1750056889026 (tabel tetap dipakai transaksi)
  await addColumnIfMissing(
    db,
    "ws_disposal_methods",
    "status",
    "SMALLINT NOT NULL DEFAULT 1 AFTER title"
  )
  await addColumnIfMissing(
    db,
    "ws_disposal_transactions",
    "report_number",
    "VARCHAR(255) NULL"
  )
  await addColumnIfMissing(
    db,
    "ws_disposal_transactions",
    "comment",
    "TEXT NULL"
  )
  await addColumnIfMissing(
    db,
    "ws_disposal_transactions",
    "disposal_discard_qty",
    "DOUBLE NULL AFTER change_qty"
  )
  await addColumnIfMissing(
    db,
    "ws_disposal_transactions",
    "disposal_received_qty",
    "DOUBLE NULL AFTER disposal_discard_qty"
  )
  await addColumnIfMissing(
    db,
    "ws_disposal_transactions",
    "disposal_instruction_id",
    "INT NULL"
  )

  // Seed metode pemusnahan + alasannya (dulu 1753710510726)
  await db
    .insertInto("ws_disposal_methods")
    .values([
      { id: 1, title: "disposal_shipments", status: 0 },
      { id: 2, title: "trial", status: 0 },
      { id: 3, title: "self_disposal", status: 0 },
      { id: 4, title: "landfill", status: 1 },
      { id: 5, title: "incineration", status: 1 },
      { id: 6, title: "sterilization", status: 1 },
    ])
    .onDuplicateKeyUpdate({
      title: sql`values(title)`,
      status: sql`values(status)`,
    })
    .execute()

  await db
    .insertInto("ws_disposal_method_reasons")
    .values([
      { id: 1, disposal_method_id: 3, transaction_reason_id: 10 },
      { id: 2, disposal_method_id: 2, transaction_reason_id: 10 },
      { id: 3, disposal_method_id: 1, transaction_reason_id: 13 },
      { id: 4, disposal_method_id: 1, transaction_reason_id: 9 },
      { id: 5, disposal_method_id: 1, transaction_reason_id: 12 },
    ])
    .onDuplicateKeyUpdate({
      disposal_method_id: sql`values(disposal_method_id)`,
      transaction_reason_id: sql`values(transaction_reason_id)`,
    })
    .execute()

  // Seed jenis instruksi (sama dengan views/1754551856000); hanya id yang belum ada
  const existingTypes = await db
    .selectFrom("ws_disposal_instruction_types")
    .select("id")
    .execute()
  const existingTypeIds = new Set(existingTypes.map((row) => Number(row.id)))
  const instructionTypes = [
    { id: 1, title: "Diserahkan Ke Unit Kesling" },
    { id: 2, title: "Uji Bpom/Kemenkes" },
  ].filter((row) => !existingTypeIds.has(row.id))
  if (instructionTypes.length > 0) {
    await db
      .insertInto("ws_disposal_instruction_types")
      .values(instructionTypes)
      .execute()
  }
}

export async function down(): Promise<void> {
  // Sengaja no-op: tabel dan kolom ini mungkin sudah ada sebelum migration ini
  // (dibuat oleh migration lama), jadi rollback tidak boleh menghapusnya.
}
