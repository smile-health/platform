/**
 * Seeder master data semua program dari SMILE 5 production onprem (Pusdatin).
 *
 * Sumber data: ./data/prod-master-20261201/*.json.gz, diekspor READ-ONLY dari replika
 * prod_smile5 (lihat _manifest.json). Tidak ada data user, pasien, atau transaksi prod.
 *
 * Prinsip:
 * - ID prod TIDAK dipakai langsung (ID material, satuan, alasan, dll. berbeda antar DB).
 *   Setiap baris dicocokkan lewat kunci alami (nama/kode/pasangan FK). Yang belum ada
 *   ditambahkan, yang sudah ada dibiarkan. Aman dijalankan berulang.
 * - Pengecualian: entities memakai ID global yang sama dengan prod. Hanya entitas yang
 *   sudah ada di SMILE Health (sampel) yang diberi keanggotaan program.
 * - Program baru (belum ada di SMILE Health) dibuat, lalu pada impor pertama di-assign
 *   ke user video (web + mobile) di VIDEO_USERS.
 */
import { promises as fs } from "fs"
import type { Kysely } from "kysely"
import path from "path"
import { gunzipSync } from "zlib"

const DATA_DIR = path.join(__dirname, "data", "prod-master-20261201")
const VIDEO_USERS = ["smilehealth_superadmin", "smilehealth_mobile"]
// Program yang sudah dipensiunkan di SMILE Health (lihat migration main 1787000000004 dan
// 1796300000000). Jangan dibuat ulang walaupun masih ada di data prod.
const RETIRED_PROGRAM_KEYS = new Set(["dengue_beneficiaries"])
const CHUNK = 500

type Row = Record<string, any>
type IdMap = Map<number, number>

const norm = (v: unknown) =>
  (v ?? "")
    .toString()
    .replace(/\\\\/g, "\\")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()

// data per tabel disimpan sebagai <tabel>.json.gz (10,7 MB -> ±0,8 MB)
async function load(name: string): Promise<Row[]> {
  const buf = await fs.readFile(path.join(DATA_DIR, `${name}.json.gz`))
  return JSON.parse(gunzipSync(buf).toString("utf8"))
}

async function insertChunks(db: Kysely<any>, table: string, rows: Row[]) {
  for (let i = 0; i < rows.length; i += CHUNK) {
    await db
      .insertInto(table)
      .values(rows.slice(i, i + CHUNK))
      .execute()
  }
}

/**
 * Cocokkan baris prod ke tabel SMILE Health lewat kunci alami.
 * - key(row, "prod"|"sh") menghasilkan kunci; null = baris dilewati.
 * - build(row) menghasilkan baris insert (tanpa id) atau null untuk dilewati.
 * Mengembalikan peta id prod -> id SMILE Health dan jumlah baris baru.
 */
async function syncByKey(
  db: Kysely<any>,
  table: string,
  prodRows: Row[],
  key: (r: Row, side: "prod" | "sh") => string | null,
  build: (r: Row) => Row | null,
  opts: { keepId?: (r: Row) => number | null } = {}
): Promise<{ map: IdMap; inserted: number }> {
  const readExisting = async () => {
    const existing = await db.selectFrom(table).selectAll().execute()
    const byKey = new Map<string, number>()
    for (const r of existing as Row[]) {
      if (r.deleted_at) continue
      const k = key(r, "sh")
      if (k !== null && !byKey.has(k)) byKey.set(k, Number(r.id))
    }
    return byKey
  }

  let byKey = await readExisting()
  const toInsert: Row[] = []
  const pending = new Set<string>()
  for (const r of prodRows) {
    const k = key(r, "prod")
    if (k === null || byKey.has(k) || pending.has(k)) continue
    const row = build(r)
    if (!row) continue
    const id = opts.keepId?.(r)
    if (id) row.id = id
    toInsert.push(row)
    pending.add(k)
  }
  if (toInsert.length) {
    // baris ber-id eksplisit dulu, supaya auto-increment tidak bentrok dengannya
    await insertChunks(
      db,
      table,
      toInsert.filter((r) => r.id)
    )
    await insertChunks(
      db,
      table,
      toInsert.filter((r) => !r.id)
    )
    byKey = await readExisting()
  }

  const map: IdMap = new Map()
  for (const r of prodRows) {
    const k = key(r, "prod")
    if (k === null) continue
    const id = byKey.get(k)
    if (id !== undefined) map.set(Number(r.id), id)
  }
  console.log(`  ${table}: +${toInsert.length} baris, ${map.size} terpetakan`)
  return { map, inserted: toInsert.length }
}

const pick = (r: Row, cols: string[]) => {
  const o: Row = {}
  for (const c of cols) if (c in r) o[c] = r[c]
  return o
}
const m = (map: IdMap, id: unknown) =>
  id === null || id === undefined ? null : (map.get(Number(id)) ?? null)

export async function seed(database: Kysely<any>): Promise<void> {
  const db = database as Kysely<any>
  const D = Object.fromEntries(
    await Promise.all(
      (await fs.readdir(DATA_DIR))
        .filter((f) => f.endsWith(".json.gz"))
        .map(async (f) => [
          f.replace(/\.json\.gz$/, ""),
          await load(f.replace(/\.json\.gz$/, "")),
        ])
    )
  ) as Record<string, Row[]>
  D.workspaces = D.workspaces.filter(
    (w) => !RETIRED_PROGRAM_KEYS.has(norm(w.key))
  )

  console.log("1) Referensi global")
  const byName = (col: string) => (r: Row) => (r[col] ? norm(r[col]) : null)
  const simple = async (
    table: string,
    col: string,
    cols: string[],
    fk?: (r: Row) => Row | null
  ) =>
    syncByKey(db, table, D[table], byName(col), (r) => {
      const base = pick(r, cols)
      return fk ? (fk(base) ? { ...base, ...fk(base) } : null) : base
    })

  const levels = (
    await simple("material_levels", "name", ["name", "order", "enable"])
  ).map
  const types = (await simple("material_types", "name", ["name"])).map
  const subtypes = (
    await syncByKey(
      db,
      "material_subtypes",
      D.material_subtypes,
      byName("name"),
      (r) => ({ name: r.name, material_type_id: m(types, r.material_type_id) })
    )
  ).map
  await syncByKey(
    db,
    "material_subtype_relations",
    D.material_subtype_relations,
    (r, side) =>
      side === "prod"
        ? `${m(subtypes, r.from_material_subtype_id)}:${m(subtypes, r.to_material_subtype_id)}`
        : `${r.from_material_subtype_id}:${r.to_material_subtype_id}`,
    (r) => {
      const a = m(subtypes, r.from_material_subtype_id)
      const b = m(subtypes, r.to_material_subtype_id)
      return a && b
        ? { from_material_subtype_id: a, to_material_subtype_id: b }
        : null
    }
  )
  const units = (await simple("material_units", "name", ["name", "type"])).map
  const manufactureTypes = (await simple("manufacture_types", "name", ["name"]))
    .map
  await simple("entity_types", "name", [
    "name",
    "external_properties",
    "integration_type",
  ])
  await simple("entity_tags", "title", [
    "title",
    "integration_type",
    "external_properties",
    "is_open_vial",
  ])
  const trxTypes = (
    await simple("ws_transaction_types", "title", [
      "title",
      "title_en",
      "change_type",
      "enable",
      "sequence",
    ])
  ).map
  await simple("ws_order_types", "name", ["name"])
  await simple("ws_order_statuses", "name", ["name"])
  await simple("ws_order_cancel_reasons", "name", ["name"])
  await syncByKey(
    db,
    "ws_order_reasons",
    D.ws_order_reasons,
    (r) => `${norm(r.name)}|${norm(r.order_type)}`,
    (r) => pick(r, ["name", "order_type"])
  )
  const disposalMethods = (
    await simple("ws_disposal_methods", "title", ["title", "status"])
  ).map
  await simple("ws_stock_qualities", "label", ["label"])
  await simple("ws_delivery_types", "name", ["name"])
  const budgetSources = (
    await simple("budget_sources", "name", [
      "name",
      "description",
      "is_restricted",
      "is_custom",
    ])
  ).map

  console.log("2) Program")
  const shWorkspaces = (await db
    .selectFrom("workspaces")
    .selectAll()
    .execute()) as Row[]
  const usedIds = new Set(shWorkspaces.map((w) => Number(w.id)))
  const progs = await syncByKey(
    db,
    "workspaces",
    D.workspaces,
    (r) => norm(r.key),
    (r) => ({
      ...pick(r, [
        "key",
        "name",
        "config",
        "description",
        "is_beneficiaries",
        "program_uuid",
      ]),
      app_type: "logistic",
    }),
    // pakai id prod kalau belum terpakai di SMILE Health, supaya mudah ditelusuri
    { keepId: (r) => (usedIds.has(Number(r.id)) ? null : Number(r.id)) }
  )
  const P = progs.map
  const newProgramIds = D.workspaces
    .filter((w) => !shWorkspaces.some((s) => norm(s.key) === norm(w.key)))
    .map((w) => P.get(Number(w.id))!)
    .filter(Boolean)
  console.log(`  program baru: ${newProgramIds.join(", ") || "-"}`)

  const trxReasons = (
    await syncByKey(
      db,
      "ws_transaction_reasons",
      D.ws_transaction_reasons,
      (r, side) =>
        side === "prod"
          ? `${m(P, r.program_id) ?? "x"}|${m(trxTypes, r.transaction_type_id)}|${norm(r.title)}`
          : `${r.program_id}|${r.transaction_type_id}|${norm(r.title)}`,
      (r) => {
        const program_id = m(P, r.program_id)
        if (!program_id) return null
        return {
          ...pick(r, [
            "title",
            "title_en",
            "is_other",
            "is_purchase",
            "status",
          ]),
          program_id,
          transaction_type_id: m(trxTypes, r.transaction_type_id),
        }
      }
    )
  ).map
  await syncByKey(
    db,
    "ws_disposal_method_reasons",
    D.ws_disposal_method_reasons,
    (r, side) =>
      side === "prod"
        ? `${m(disposalMethods, r.disposal_method_id)}|${m(trxReasons, r.transaction_reason_id)}`
        : `${r.disposal_method_id}|${r.transaction_reason_id}`,
    (r) => {
      const a = m(disposalMethods, r.disposal_method_id)
      const b = m(trxReasons, r.transaction_reason_id)
      return a && b ? { disposal_method_id: a, transaction_reason_id: b } : null
    }
  )
  // alasan laporan kejadian: induk dulu, lalu anak
  const errParents = D.ws_event_report_reasons.filter((r) => !r.parent_id)
  const errMap = (
    await syncByKey(
      db,
      "ws_event_report_reasons",
      errParents,
      (r, side) =>
        side === "prod"
          ? `${m(P, r.program_id)}|-|${norm(r.title)}`
          : `${r.program_id}|${r.parent_id ? r.parent_id : "-"}|${norm(r.title)}`,
      (r) =>
        m(P, r.program_id)
          ? {
              ...pick(r, ["title", "description", "is_active"]),
              program_id: m(P, r.program_id),
            }
          : null
    )
  ).map
  await syncByKey(
    db,
    "ws_event_report_reasons",
    D.ws_event_report_reasons.filter((r) => r.parent_id),
    (r, side) =>
      side === "prod"
        ? `${m(P, r.program_id)}|${m(errMap, r.parent_id)}|${norm(r.title)}`
        : `${r.program_id}|${r.parent_id ? r.parent_id : "-"}|${norm(r.title)}`,
    (r) =>
      m(P, r.program_id) && m(errMap, r.parent_id)
        ? {
            ...pick(r, ["title", "description", "is_active"]),
            program_id: m(P, r.program_id),
            parent_id: m(errMap, r.parent_id),
          }
        : null
  )
  await syncByKey(
    db,
    "budget_source_workspaces",
    D.budget_source_workspaces,
    (r, side) =>
      side === "prod"
        ? `${m(budgetSources, r.budget_source_id)}|${m(P, r.workspace_id)}`
        : `${r.budget_source_id}|${r.workspace_id}`,
    (r) =>
      m(budgetSources, r.budget_source_id) && m(P, r.workspace_id)
        ? {
            budget_source_id: m(budgetSources, r.budget_source_id),
            workspace_id: m(P, r.workspace_id),
            status: r.status,
          }
        : null
  )
  const activities = (
    await syncByKey(
      db,
      "ws_activities",
      D.ws_activities,
      (r, side) =>
        side === "prod"
          ? `${m(P, r.program_id)}|${norm(r.name)}`
          : `${r.program_id}|${norm(r.name)}`,
      (r) =>
        m(P, r.program_id)
          ? {
              ...pick(r, [
                "name",
                "is_ordered_sales",
                "is_ordered_purchase",
                "is_final_distribution",
                "protocol",
                "status",
                "code",
              ]),
              program_id: m(P, r.program_id),
            }
          : null
    )
  ).map

  console.log("3) Material")
  // Kode material SMILE Health tidak selalu sama dengan prod: cocokkan kode+level,
  // lalu nama+level sebagai cadangan.
  const shMaterials = (await db
    .selectFrom("materials")
    .select(["id", "code", "name", "material_level_id", "deleted_at"])
    .execute()) as Row[]
  const byCode = new Map<string, number>()
  const byMatName = new Map<string, number>()
  for (const r of shMaterials) {
    if (r.deleted_at) continue
    byCode.set(`${r.material_level_id}|${norm(r.code)}`, Number(r.id))
    byMatName.set(`${r.material_level_id}|${norm(r.name)}`, Number(r.id))
  }
  // materials.created_by/updated_by wajib: pakai superadmin SMILE Health sebagai pencatat
  const actor = (await db
    .selectFrom("users")
    .select("id")
    .where("username", "=", VIDEO_USERS[0])
    .executeTakeFirstOrThrow()) as Row
  // 243 material prod menunjuk satuan "test" yang sudah dihapus di prod: pakai "pcs"
  const pcs = (await db
    .selectFrom("material_units")
    .select("id")
    .where("name", "=", "pcs")
    .where("deleted_at", "is", null)
    .executeTakeFirstOrThrow()) as Row
  const unit = (id: unknown) => m(units, id) ?? Number(pcs.id)
  const materials: IdMap = new Map()
  const newMaterials: Row[] = []
  for (const r of D.materials) {
    const level = m(levels, r.material_level_id)
    const hit =
      byCode.get(`${level}|${norm(r.code)}`) ??
      byMatName.get(`${level}|${norm(r.name)}`)
    if (hit) {
      materials.set(Number(r.id), hit)
      continue
    }
    newMaterials.push({
      ...pick(r, [
        "name",
        "description",
        "code",
        "hierarchy_code",
        "consumption_unit_per_distribution_unit",
        "is_temperature_sensitive",
        "min_retail_price",
        "max_retail_price",
        "min_temperature",
        "max_temperature",
        "is_managed_in_batch",
        "status",
        "is_stock_opname_mandatory",
        "is_kfa",
      ]),
      material_level_id: level,
      unit_of_consumption_id: unit(r.unit_of_consumption_id),
      unit_of_distribution_id: unit(r.unit_of_distribution_id),
      material_type_id: m(types, r.material_type_id),
      material_subtype_id: m(subtypes, r.material_subtype_id),
      created_by: actor.id,
      updated_by: actor.id,
      __prod_id: Number(r.id),
    })
  }
  // insert satu per satu agar id baru bisa dipetakan tanpa ambigu
  for (const row of newMaterials) {
    const { __prod_id, ...values } = row
    const res = await db
      .insertInto("materials")
      .values(values)
      .executeTakeFirst()
    materials.set(__prod_id, Number(res.insertId))
  }
  console.log(
    `  materials: +${newMaterials.length} baris, ${materials.size} terpetakan`
  )

  await syncByKey(
    db,
    "material_relations",
    D.material_relations,
    (r, side) =>
      side === "prod"
        ? `${m(materials, r.child_material_id)}|${m(materials, r.parent_material_id)}`
        : `${r.child_material_id}|${r.parent_material_id}`,
    (r) => {
      const c = m(materials, r.child_material_id)
      const p = m(materials, r.parent_material_id)
      return c && p ? { child_material_id: c, parent_material_id: p } : null
    }
  )

  const manufactures = (
    await syncByKey(
      db,
      "manufactures",
      D.manufactures,
      byName("name"),
      (r) => ({
        // kontak manufaktur sengaja tidak diambil dari prod
        ...pick(r, ["name", "reference_id", "description", "status"]),
        type: m(manufactureTypes, r.type) ?? r.type,
        contact_name: "",
        phone_number: "",
        email: "",
        address: "",
      })
    )
  ).map
  await syncByKey(
    db,
    "material_volumes",
    D.material_volumes,
    (r, side) =>
      side === "prod"
        ? `${m(materials, r.material_id)}|${m(manufactures, r.manufacture_id)}`
        : `${r.material_id}|${r.manufacture_id}`,
    (r) =>
      m(materials, r.material_id) && m(manufactures, r.manufacture_id)
        ? {
            ...pick(r, [
              "box_length",
              "box_width",
              "box_height",
              "unit_per_box",
            ]),
            material_id: m(materials, r.material_id),
            manufacture_id: m(manufactures, r.manufacture_id),
          }
        : null
  )
  await syncByKey(
    db,
    "manufacture_workspaces",
    D.manufacture_workspaces,
    (r, side) =>
      side === "prod"
        ? `${m(manufactures, r.manufacture_id)}|${m(P, r.workspace_id)}`
        : `${r.manufacture_id}|${r.workspace_id}`,
    (r) =>
      m(manufactures, r.manufacture_id) && m(P, r.workspace_id)
        ? {
            manufacture_id: m(manufactures, r.manufacture_id),
            workspace_id: m(P, r.workspace_id),
            status: r.status,
          }
        : null
  )

  console.log("4) Material per program")
  const wsMaterials = (
    await syncByKey(
      db,
      "material_workspaces",
      D.material_workspaces,
      (r, side) =>
        side === "prod"
          ? `${m(materials, r.material_id)}|${m(P, r.workspace_id)}`
          : `${r.material_id}|${r.workspace_id}`,
      (r) =>
        m(materials, r.material_id) && m(P, r.workspace_id)
          ? {
              ...pick(r, ["status", "is_open_vial", "is_addremove"]),
              material_id: m(materials, r.material_id),
              workspace_id: m(P, r.workspace_id),
            }
          : null
    )
  ).map
  await syncByKey(
    db,
    "ws_material_activities",
    D.ws_material_activities,
    (r, side) =>
      side === "prod"
        ? `${m(wsMaterials, r.material_id)}|${m(activities, r.activity_id)}`
        : `${r.material_id}|${r.activity_id}`,
    (r) =>
      m(wsMaterials, r.material_id) && m(activities, r.activity_id)
        ? {
            ...pick(r, ["is_sequence", "is_patient_needed"]),
            material_id: m(wsMaterials, r.material_id),
            activity_id: m(activities, r.activity_id),
          }
        : null
  )
  await syncByKey(
    db,
    "ws_material_manufactures",
    D.ws_material_manufactures,
    (r, side) =>
      side === "prod"
        ? `${m(wsMaterials, r.material_id)}|${m(manufactures, r.manufacture_id)}`
        : `${r.material_id}|${r.manufacture_id}`,
    (r) =>
      m(wsMaterials, r.material_id) && m(manufactures, r.manufacture_id)
        ? {
            material_id: m(wsMaterials, r.material_id),
            manufacture_id: m(manufactures, r.manufacture_id),
          }
        : null
  )
  await syncByKey(
    db,
    "ws_material_companions",
    D.ws_material_companions,
    (r, side) =>
      side === "prod"
        ? `${m(wsMaterials, r.material_id)}|${m(wsMaterials, r.companion_id)}`
        : `${r.material_id}|${r.companion_id}`,
    (r) =>
      m(wsMaterials, r.material_id) && m(wsMaterials, r.companion_id)
        ? {
            material_id: m(wsMaterials, r.material_id),
            companion_id: m(wsMaterials, r.companion_id),
          }
        : null
  )
  // ws_material_substitutions & ws_material_ratios bergantung pada ws_program_plans
  // (rencana program prod) yang tidak ikut diimpor, jadi dilewati.

  console.log("5) Entitas sampel per program")
  const shEntityIds = new Set(
    ((await db.selectFrom("entities").select("id").execute()) as Row[]).map(
      (r) => Number(r.id)
    )
  )
  const entityWs = (
    await syncByKey(
      db,
      "entity_workspaces",
      D.entity_workspaces.filter((r) => shEntityIds.has(Number(r.entity_id))),
      (r, side) =>
        side === "prod"
          ? `${r.entity_id}|${m(P, r.workspace_id)}`
          : `${r.entity_id}|${r.workspace_id}`,
      (r) =>
        m(P, r.workspace_id)
          ? {
              ...pick(r, ["entity_id", "status", "is_vendor", "is_relocation"]),
              workspace_id: m(P, r.workspace_id),
            }
          : null
    )
  ).map
  await syncByKey(
    db,
    "ws_entity_activities",
    D.ws_entity_activities,
    (r, side) =>
      side === "prod"
        ? `${m(entityWs, r.entity_id)}|${m(activities, r.activity_id)}`
        : `${r.entity_id}|${r.activity_id}`,
    (r) =>
      m(entityWs, r.entity_id) && m(activities, r.activity_id)
        ? {
            ...pick(r, ["start_date", "end_date"]),
            entity_id: m(entityWs, r.entity_id),
            activity_id: m(activities, r.activity_id),
          }
        : null
  )
  await syncByKey(
    db,
    "ws_entity_material_activities",
    D.ws_entity_material_activities,
    (r, side) =>
      side === "prod"
        ? `${m(entityWs, r.entity_id)}|${m(wsMaterials, r.material_id)}|${m(activities, r.activity_id)}`
        : `${r.entity_id}|${r.material_id}|${r.activity_id}`,
    (r) =>
      m(entityWs, r.entity_id) &&
      m(wsMaterials, r.material_id) &&
      m(activities, r.activity_id)
        ? {
            ...pick(r, [
              "min",
              "max",
              "consumption_rate",
              "retailer_price",
              "tax",
            ]),
            entity_id: m(entityWs, r.entity_id),
            material_id: m(wsMaterials, r.material_id),
            activity_id: m(activities, r.activity_id),
          }
        : null
  )
  const customerVendors = (
    await syncByKey(
      db,
      "ws_customer_vendors",
      D.ws_customer_vendors,
      (r, side) =>
        side === "prod"
          ? `${m(P, r.program_id)}|${m(entityWs, r.customer_id)}|${m(entityWs, r.vendor_id)}`
          : `${r.program_id}|${r.customer_id}|${r.vendor_id}`,
      (r) =>
        m(P, r.program_id) &&
        m(entityWs, r.customer_id) &&
        m(entityWs, r.vendor_id)
          ? {
              ...pick(r, [
                "is_distribution",
                "is_consumption",
                "is_extermination",
              ]),
              program_id: m(P, r.program_id),
              customer_id: m(entityWs, r.customer_id),
              vendor_id: m(entityWs, r.vendor_id),
            }
          : null
    )
  ).map
  await syncByKey(
    db,
    "ws_customer_vendor_activities",
    D.ws_customer_vendor_activities,
    (r, side) =>
      side === "prod"
        ? `${m(customerVendors, r.customer_vendor_id)}|${m(activities, r.activity_id)}`
        : `${r.customer_vendor_id}|${r.activity_id}`,
    (r) =>
      m(customerVendors, r.customer_vendor_id) && m(activities, r.activity_id)
        ? {
            customer_vendor_id: m(customerVendors, r.customer_vendor_id),
            activity_id: m(activities, r.activity_id),
          }
        : null
  )

  console.log("6) User video -> program baru (hanya impor pertama)")
  if (newProgramIds.length) {
    const users = (await db
      .selectFrom("users")
      .select(["id", "username", "entity_id"])
      .where("username", "in", VIDEO_USERS)
      .execute()) as Row[]
    for (const u of users) {
      for (const programId of newProgramIds) {
        const has = await db
          .selectFrom("user_workspaces")
          .select("id")
          .where("user_id", "=", u.id)
          .where("workspace_id", "=", programId)
          .where("deleted_at", "is", null)
          .executeTakeFirst()
        if (!has) {
          await db
            .insertInto("user_workspaces")
            .values({ user_id: u.id, workspace_id: programId, status: 1 })
            .execute()
        }
        // entitas user wajib anggota program agar program bisa dibuka di web/mobile
        let ew = (await db
          .selectFrom("entity_workspaces")
          .select("id")
          .where("entity_id", "=", u.entity_id)
          .where("workspace_id", "=", programId)
          .where("deleted_at", "is", null)
          .executeTakeFirst()) as Row | undefined
        if (!ew) {
          const res = await db
            .insertInto("entity_workspaces")
            .values({
              entity_id: u.entity_id,
              workspace_id: programId,
              status: 1,
            })
            .executeTakeFirst()
          ew = { id: Number(res.insertId) }
        }
        const programActivities = (await db
          .selectFrom("ws_activities")
          .select("id")
          .where("program_id", "=", programId)
          .where("deleted_at", "is", null)
          .execute()) as Row[]
        for (const a of programActivities) {
          const hasEa = await db
            .selectFrom("ws_entity_activities")
            .select("id")
            .where("entity_id", "=", ew.id)
            .where("activity_id", "=", a.id)
            .executeTakeFirst()
          if (!hasEa) {
            await db
              .insertInto("ws_entity_activities")
              .values({ entity_id: ew.id, activity_id: a.id })
              .execute()
          }
        }
      }
      console.log(`  ${u.username}: program ${newProgramIds.join(", ")}`)
    }
  } else {
    console.log("  tidak ada program baru, user tidak diubah")
  }
}
