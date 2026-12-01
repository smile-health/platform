/**
 * Data OLTP dummy yang berkesinambungan untuk program hasil impor prod
 * (jalankan SETELAH 1796150000000_prod_master_all_programs_seed.ts).
 *
 * Per program, untuk entitas sampel dan beberapa material:
 * - Desember 2025 s.d. November 2026, satu bulan per siklus.
 * - Entitas puncak (vendor tanpa vendor) menerima stok tiap kuartal (Add Stock) dengan batch baru.
 * - Distribusi turun mengikuti ws_customer_vendors (prod): order (riwayat status lengkap),
 *   Pengeluaran di vendor dan Penerimaan di customer pada batch yang sama (FEFO).
 * - Entitas ujung (puskesmas dkk.) mencatat Konsumsi mingguan, Stock Count tiap kuartal,
 *   dan sesekali Pembuangan kalau program punya alasan pembuangan.
 * - Program tanpa rantai distribusi: tiap entitas menerima stok sendiri lalu konsumsi.
 * - Saldo ws_stocks selalu sama dengan opening_qty + change_qty transaksi terakhir; tidak ada
 *   stok negatif. Order bulan terakhir sebagian dibiarkan pending.
 *
 * Penanda: uuid transaksi berawalan "5eed", ws_orders.metadata {"seed":"dummy-oltp-20261201"}.
 * Program yang sudah punya penanda dilewati (aman dijalankan ulang).
 *
 * Opt-in: hanya jalan kalau env SEED_DUMMY_OLTP=1, supaya `db:seed` biasa tidak mengisi
 * ribuan transaksi dummy. Contoh: SEED_DUMMY_OLTP=1 bun run view:run 1796150000001_dummy_oltp_sampling_seed.ts
 */
import { randomBytes } from "crypto"
import type { Kysely } from "kysely"

const MARK = "dummy-oltp-20261201"
const START = Date.UTC(2025, 11, 1) // 1 Des 2025
const MONTHS = 12
const MATERIALS_PER_PROGRAM = 5
// Program yang sudah punya data OLTP kaya tidak disentuh
const SKIP_KEYS = new Set([
  "immunization",
  "immunization_beneficiaries",
  "dengue_beneficiaries",
  "waste_management",
  "cancer",
])

type Row = Record<string, any>

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const uuid = () => {
  const h = randomBytes(16).toString("hex")
  return `5eed${h.slice(4, 8)}-${h.slice(8, 12)}-7${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`
}
const day = (monthIdx: number, d: number, hour = 9) => {
  const dt = new Date(START)
  dt.setUTCMonth(dt.getUTCMonth() + monthIdx)
  dt.setUTCDate(d)
  dt.setUTCHours(hour - 7, Math.floor((d * 7) % 60)) // jam WIB -> UTC
  return dt
}
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000)
const round10 = (n: number) => Math.max(0, Math.round(n / 10) * 10)

export async function seed(database: Kysely<any>): Promise<void> {
  if (process.env.SEED_DUMMY_OLTP !== "1") {
    console.log(
      `[${MARK}] dilewati: set SEED_DUMMY_OLTP=1 untuk mengisi data OLTP dummy`
    )
    return
  }
  const db = database as Kysely<any>
  const actor = (await db
    .selectFrom("users")
    .select("id")
    .where("username", "=", "smilehealth_superadmin")
    .executeTakeFirstOrThrow()) as Row
  const tt = Object.fromEntries(
    (
      (await db
        .selectFrom("ws_transaction_types")
        .select(["id", "title"])
        .execute()) as Row[]
    ).map((r) => [r.title, Number(r.id)])
  )
  const T = {
    count: tt["Stock Count"],
    issue: tt["Pengeluaran"],
    receipt: tt["Penerimaan"],
    disposal: tt["Pembuangan"],
    add: tt["Add Stock"],
    consume: tt["Konsumsi"],
  }
  const orderReason = (await db
    .selectFrom("ws_order_reasons")
    .select("id")
    .where("name", "=", "low_stock")
    .where("order_type", "=", "request")
    .executeTakeFirst()) as Row | undefined

  const programs = (
    (await db
      .selectFrom("workspaces")
      .selectAll()
      .where("deleted_at", "is", null)
      .execute()) as Row[]
  )
    .filter((w) => !SKIP_KEYS.has(w.key))
    .sort((a, b) => Number(a.id) - Number(b.id))

  for (const prog of programs) {
    const pid = Number(prog.id)
    const done = await db
      .selectFrom("ws_transactions as t")
      .innerJoin("entity_workspaces as ew", "ew.id", "t.entity_id")
      .select("t.id")
      .where("ew.workspace_id", "=", pid)
      .where("t.uuid", "like", "5eed%")
      .executeTakeFirst()
    if (done) {
      console.log(`${prog.key}: sudah ada data dummy, dilewati`)
      continue
    }
    const r = rng(pid * 7919)
    const pick = <X>(xs: X[]) => xs[Math.floor(r() * xs.length)]
    const isImm = JSON.stringify(prog.config ?? "").includes("is_immunization")

    const activity = (
      (await db
        .selectFrom("ws_activities")
        .select(["id", "name"])
        .where("program_id", "=", pid)
        .where("deleted_at", "is", null)
        .orderBy("id")
        .execute()) as Row[]
    ).sort(
      (a, b) => Number(/rutin/i.test(b.name)) - Number(/rutin/i.test(a.name))
    )[0]
    if (!activity) {
      console.log(`${prog.key}: tanpa aktivitas, dilewati`)
      continue
    }
    const actId = Number(activity.id)

    const ents = (await db
      .selectFrom("entity_workspaces as ew")
      .innerJoin("entities as e", "e.id", "ew.entity_id")
      .select([
        "ew.id as ew",
        "e.id as eid",
        "e.name",
        "e.type",
        "e.entity_tag_id",
      ])
      .where("ew.workspace_id", "=", pid)
      .where("ew.deleted_at", "is", null)
      .execute()) as Row[]
    if (!ents.length) continue
    const entBy = new Map(ents.map((e) => [Number(e.ew), e]))
    const edges = (
      (await db
        .selectFrom("ws_customer_vendors")
        .select(["customer_id", "vendor_id"])
        .where("program_id", "=", pid)
        .where("is_distribution", "=", 1)
        .where("deleted_at", "is", null)
        .execute()) as Row[]
    )
      .map((e) => ({ c: Number(e.customer_id), v: Number(e.vendor_id) }))
      .filter((e) => entBy.has(e.c) && entBy.has(e.v) && e.c !== e.v)
    // satu vendor per customer agar pohon distribusi jelas
    const vendorOf = new Map<number, number>()
    for (const e of edges) if (!vendorOf.has(e.c)) vendorOf.set(e.c, e.v)
    const children = new Map<number, number[]>()
    for (const [c, v] of vendorOf)
      children.set(v, [...(children.get(v) ?? []), c])
    const depth = (ew: number): number => {
      let d = 0
      let x = ew
      const seen = new Set<number>()
      while (vendorOf.has(x) && !seen.has(x)) {
        seen.add(x)
        x = vendorOf.get(x)!
        d++
      }
      return d
    }
    // entitas di luar pohon berdiri sendiri (menerima stok sendiri)
    const roots = ents
      .map((e) => Number(e.ew))
      .filter((ew) => !vendorOf.has(ew))
    // entitas ujung = bukan vendor bagi siapa pun (termasuk entitas mandiri)
    const leaves = ents
      .map((e) => Number(e.ew))
      .filter((ew) => !children.has(ew))
    const leavesUnder = (ew: number): number[] =>
      children.has(ew) ? children.get(ew)!.flatMap(leavesUnder) : [ew]

    // material: varian level 3 yang induk level 2-nya ada di program, utamakan yang punya EMA
    const mats = (await db
      .selectFrom("material_workspaces as mw")
      .innerJoin("materials as m", "m.id", "mw.material_id")
      .innerJoin("material_relations as mr", "mr.child_material_id", "m.id")
      .innerJoin("material_workspaces as pw", (j) =>
        j
          .onRef("pw.material_id", "=", "mr.parent_material_id")
          .on("pw.workspace_id", "=", pid)
      )
      .select(["mw.id as wid", "pw.id as parent_wid", "m.name"])
      .where("mw.workspace_id", "=", pid)
      .where("m.material_level_id", "=", 3)
      .where("mw.deleted_at", "is", null)
      .where("m.deleted_at", "is", null)
      .execute()) as Row[]
    if (!mats.length) {
      console.log(`${prog.key}: tanpa material level 3, dilewati`)
      continue
    }
    const emaCount = new Map<number, number>()
    for (const row of (await db
      .selectFrom("ws_entity_material_activities")
      .select(["material_id"])
      .where("material_id", "in", [
        ...new Set(mats.map((x) => Number(x.parent_wid))),
      ])
      .execute()) as Row[])
      emaCount.set(
        Number(row.material_id),
        (emaCount.get(Number(row.material_id)) ?? 0) + 1
      )
    const seenParent = new Set<number>()
    const chosen = mats
      .map((x) => ({
        wid: Number(x.wid),
        parent: Number(x.parent_wid),
        name: x.name,
        score: emaCount.get(Number(x.parent_wid)) ?? 0,
      }))
      .sort((a, b) => b.score - a.score || a.wid - b.wid)
      .filter((x) =>
        seenParent.has(x.parent) ? false : (seenParent.add(x.parent), true)
      )
      .slice(0, MATERIALS_PER_PROGRAM)

    // manufaktur per material
    const manuf = new Map<number, number[]>()
    for (const row of (await db
      .selectFrom("ws_material_manufactures")
      .select(["material_id", "manufacture_id"])
      .where(
        "material_id",
        "in",
        chosen.flatMap((c) => [c.wid, c.parent])
      )
      .execute()) as Row[])
      manuf.set(Number(row.material_id), [
        ...(manuf.get(Number(row.material_id)) ?? []),
        Number(row.manufacture_id),
      ])
    const progManuf = (
      (await db
        .selectFrom("manufacture_workspaces")
        .select("manufacture_id")
        .where("workspace_id", "=", pid)
        .limit(20)
        .execute()) as Row[]
    ).map((x) => Number(x.manufacture_id))
    const anyManuf = Number(
      (
        (await db
          .selectFrom("manufactures")
          .select("id")
          .orderBy("id")
          .executeTakeFirstOrThrow()) as Row
      ).id
    )
    const manufFor = (c: { wid: number; parent: number }) =>
      pick(
        manuf.get(c.wid) ??
          manuf.get(c.parent) ??
          (progManuf.length ? progManuf : [anyManuf])
      )

    const budget = (
      (await db
        .selectFrom("budget_source_workspaces as bw")
        .innerJoin("budget_sources as b", "b.id", "bw.budget_source_id")
        .select(["b.id", "b.name"])
        .where("bw.workspace_id", "=", pid)
        .execute()) as Row[]
    ).sort((a, b) => Number(b.name === "APBN") - Number(a.name === "APBN"))[0]
    const disposalReason = (await db
      .selectFrom("ws_transaction_reasons")
      .select("id")
      .where("program_id", "=", pid)
      .where("transaction_type_id", "=", T.disposal)
      .where("deleted_at", "is", null)
      .executeTakeFirst()) as Row | undefined

    // user pencatat: user yang entitasnya sama, kalau ada
    const userOf = new Map<number, number>()
    for (const u of (await db
      .selectFrom("users")
      .select(["id", "entity_id"])
      .where(
        "entity_id",
        "in",
        ents.map((e) => Number(e.eid))
      )
      .orderBy("id")
      .execute()) as Row[])
      if (!userOf.has(Number(u.entity_id)))
        userOf.set(Number(u.entity_id), Number(u.id))
    const userFor = (ew: number) =>
      userOf.get(Number(entBy.get(ew)!.eid)) ?? Number(actor.id)
    const device = (ew: number) => (Number(entBy.get(ew)!.type) >= 3 ? 2 : 1)

    // entity activity + EMA wajib ada untuk entitas yang bertransaksi
    const entityActivity = new Map<number, number>()
    for (const e of ents) {
      const ew = Number(e.ew)
      let ea = (await db
        .selectFrom("ws_entity_activities")
        .select("id")
        .where("entity_id", "=", ew)
        .where("activity_id", "=", actId)
        .where("deleted_at", "is", null)
        .executeTakeFirst()) as Row | undefined
      if (!ea) {
        const res = await db
          .insertInto("ws_entity_activities")
          .values({
            entity_id: ew,
            activity_id: actId,
            start_date: new Date(START),
          })
          .executeTakeFirst()
        ea = { id: Number(res.insertId) }
      }
      entityActivity.set(ew, Number(ea.id))
    }

    // kebutuhan bulanan per (entitas ujung, material)
    const base = new Map<string, number>()
    for (const leaf of leaves)
      for (const c of chosen)
        base.set(`${leaf}|${c.wid}`, 30 + Math.floor(r() * 370))
    const monthly = (ew: number, c: { wid: number }) =>
      leavesUnder(ew).reduce((s, l) => s + (base.get(`${l}|${c.wid}`) ?? 0), 0)

    const emaRows: Row[] = []
    for (const e of ents) {
      const ew = Number(e.ew)
      for (const c of chosen) {
        const has = await db
          .selectFrom("ws_entity_material_activities")
          .select("id")
          .where("entity_id", "=", ew)
          .where("material_id", "=", c.parent)
          .where("activity_id", "=", actId)
          .executeTakeFirst()
        if (!has) {
          const need = monthly(ew, c)
          emaRows.push({
            entity_id: ew,
            material_id: c.parent,
            activity_id: actId,
            min: round10(need * 0.5),
            max: round10(need * 2),
            consumption_rate: 0,
            retailer_price: 0,
            tax: 0,
            created_by: actor.id,
            updated_by: actor.id,
          })
        }
      }
    }
    if (emaRows.length)
      await db
        .insertInto("ws_entity_material_activities")
        .values(emaRows)
        .execute()

    // ===== simulasi =====
    type Batch = {
      id: number
      code: string
      manufacture: number
      expired: Date
      prodDate: Date
    }
    type Stock = { id: number; qty: number; batch: Batch; created: Date }
    const batches = new Map<number, Batch[]>() // wid -> batch
    const stocks = new Map<string, Stock>() // ew|wid|batchId
    const trx: Row[] = []
    const orderItems: Row[] = []
    const histories: Row[] = []
    let batchSeq = 0
    const keyCode =
      String(prog.key)
        .replace(/[^a-z]/gi, "")
        .slice(0, 3)
        .toUpperCase() || "PRG"

    const newBatch = async (
      c: { wid: number; parent: number },
      at: Date,
      shortLife: boolean
    ): Promise<Batch> => {
      batchSeq++
      const prodDate = addDays(at, -(30 + Math.floor(r() * 90)))
      const expired = shortLife
        ? new Date(Date.UTC(2027, 0, 31))
        : addDays(prodDate, 540 + Math.floor(r() * 540))
      const yy = String(prodDate.getUTCFullYear()).slice(2)
      const mm = String(prodDate.getUTCMonth() + 1).padStart(2, "0")
      const code = `${keyCode}${yy}${mm}${String(pid).padStart(2, "0")}${String(batchSeq).padStart(3, "0")}`
      const manufacture = manufFor(c)
      const res = await db
        .insertInto("ws_batches")
        .values({
          manufacture_id: manufacture,
          code,
          production_date: prodDate,
          expired_date: expired,
          status: 1,
          material_id: c.wid,
          created_at: at,
          updated_at: at,
        })
        .executeTakeFirst()
      const b = {
        id: Number(res.insertId),
        code,
        manufacture,
        expired,
        prodDate,
      }
      batches.set(c.wid, [...(batches.get(c.wid) ?? []), b])
      return b
    }
    const stockOf = async (
      ew: number,
      c: { wid: number; parent: number },
      b: Batch,
      at: Date
    ): Promise<Stock> => {
      const k = `${ew}|${c.wid}|${b.id}`
      let s = stocks.get(k)
      if (!s) {
        const res = await db
          .insertInto("ws_stocks")
          .values({
            batch_id: b.id,
            entity_id: ew,
            material_id: c.wid,
            parent_material_id: c.parent,
            activity_id: actId,
            budget_source_id: budget ? budget.id : null,
            qty: 0,
            stock_quality_id: isImm ? 1 : null,
            year: b.prodDate.getUTCFullYear(),
            batch_code: b.code,
            manufacture_id: b.manufacture,
            created_by: userFor(ew),
            updated_by: userFor(ew),
            created_at: at,
            updated_at: at,
          })
          .executeTakeFirst()
        s = { id: Number(res.insertId), qty: 0, batch: b, created: at }
        stocks.set(k, s)
      }
      return s
    }
    const move = (
      ew: number,
      s: Stock,
      change: number,
      type: number,
      at: Date,
      extra: Row = {}
    ) => {
      trx.push({
        activity_id: actId,
        entity_activity_id: entityActivity.get(ew),
        opening_qty: s.qty,
        change_qty: change,
        transaction_type_id: type,
        entity_id: ew,
        stock_id: s.id,
        batch_code: s.batch.code,
        device_type: device(ew),
        actual_transaction_date: new Date(
          Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate())
        ),
        created_by: userFor(ew),
        updated_by: userFor(ew),
        created_at: at,
        updated_at: at,
        uuid: uuid(),
        ...extra,
      })
      s.qty += change
    }
    // stok tersedia per batch, kedaluwarsa paling awal dulu (FEFO)
    const fefo = (ew: number, c: { wid: number }, at: Date) =>
      (batches.get(c.wid) ?? [])
        .map((b) => stocks.get(`${ew}|${c.wid}|${b.id}`))
        .filter((s): s is Stock => !!s && s.qty > 0 && s.batch.expired > at)
        .sort((a, b) => a.batch.expired.getTime() - b.batch.expired.getTime())
    const onHand = (ew: number, c: { wid: number }, at: Date) =>
      fefo(ew, c, at).reduce((s, x) => s + x.qty, 0)

    let orders = 0
    const orderedRoots = [...roots].sort((a, b) => a - b)
    const byDepth = [...vendorOf.keys()].sort(
      (a, b) => depth(a) - depth(b) || a - b
    )

    for (let mi = 0; mi < MONTHS; mi++) {
      const season = 1 + 0.25 * Math.sin((mi / 12) * 2 * Math.PI)
      // 1) pasokan entitas puncak dan entitas mandiri tiap kuartal, satu batch baru per material
      if (mi % 3 === 0)
        for (const root of orderedRoots) {
          const standalone = !children.has(root)
          const at = day(mi, 2, 9)
          for (const c of chosen) {
            const need = monthly(root, c) * (standalone ? 3.6 : 4.2) * season
            const have = onHand(root, c, at)
            const qty = round10(need - have)
            if (qty <= 0) continue
            const b = await newBatch(c, at, mi === 0 && c === chosen[0])
            const s = await stockOf(root, c, b, at)
            move(root, s, qty, T.add, at)
          }
        }
      // 2) distribusi turun mengikuti pohon (vendor dangkal dulu)
      const lastMonth = mi === MONTHS - 1
      for (const cust of byDepth) {
        const vend = vendorOf.get(cust)!
        const d = depth(cust)
        const created = day(mi, Math.min(3 + d * 5, 24), 8 + d)
        const items: { c: (typeof chosen)[number]; qty: number }[] = []
        for (const c of chosen) {
          const target =
            monthly(cust, c) * (children.has(cust) ? 1.8 : 1.4) * season
          const qty = Math.min(
            round10(target - onHand(cust, c, created)),
            round10(onHand(vend, c, created) * 0.9)
          )
          if (qty > 0) items.push({ c, qty })
        }
        if (!items.length) continue
        const isRequest = d > 1
        const pending = lastMonth && r() < 0.3
        const res = await db
          .insertInto("ws_orders")
          .values({
            customer_id: cust,
            vendor_id: vend,
            order_status_id: pending ? 1 : 5,
            order_type_id: isRequest ? 1 : 2,
            activity_id: actId,
            device_type: device(isRequest ? cust : vend),
            is_allocated: pending ? 0 : 1,
            total_order_items: items.length,
            created_by: userFor(isRequest ? cust : vend),
            updated_by: userFor(cust),
            created_at: created,
            updated_at: pending ? created : addDays(created, 4),
            metadata: JSON.stringify({ seed: MARK }),
          })
          .executeTakeFirst()
        const orderId = Number(res.insertId)
        orders++
        const statuses = pending ? [1] : [1, 2, 3, 4, 5]
        statuses.forEach((st, i) => {
          const at = addDays(created, [0, 1, 1, 2, 4][i])
          const by =
            st === 1
              ? userFor(isRequest ? cust : vend)
              : st === 5
                ? userFor(cust)
                : userFor(vend)
          histories.push({
            order_id: orderId,
            order_status_id: st,
            created_by: by,
            updated_by: by,
            created_at: at,
            updated_at: at,
          })
        })
        for (const it of items) {
          orderItems.push({
            order_id: orderId,
            material_id: it.c.parent,
            qty: it.qty,
            ordered_qty: it.qty,
            confirmed_qty: pending ? null : it.qty,
            recommended_stock: 0,
            order_reason_id: isRequest && orderReason ? orderReason.id : null,
            created_by: userFor(isRequest ? cust : vend),
            updated_by: userFor(vend),
            created_at: created,
            updated_at: created,
          })
          if (pending) continue
          const shipped = addDays(created, 2)
          const received = addDays(created, 4)
          let left = it.qty
          for (const vs of fefo(vend, it.c, shipped)) {
            if (left <= 0) break
            const q = Math.min(left, vs.qty)
            left -= q
            orderItems.push({
              order_id: orderId,
              order_item_kfa_id: null,
              material_id: it.c.wid,
              stock_id: vs.id,
              order_stock_status_id: isImm ? 1 : null,
              qty: q,
              ordered_qty: q,
              allocated_qty: q,
              confirmed_qty: q,
              received_qty: q,
              parent_material_id: it.c.parent,
              order_reason_id: isRequest && orderReason ? orderReason.id : null,
              created_by: userFor(vend),
              updated_by: userFor(cust),
              created_at: addDays(created, 1),
              updated_at: received,
            })
            move(vend, vs, -q, T.issue, shipped, {
              order_id: orderId,
              companion_entity_id: cust,
            })
            const cs = await stockOf(cust, it.c, vs.batch, received)
            move(cust, cs, q, T.receipt, received, {
              order_id: orderId,
              companion_entity_id: vend,
            })
          }
        }
      }
      // 3) konsumsi mingguan di entitas ujung
      for (const leaf of leaves) {
        if (children.has(leaf)) continue
        for (const c of chosen) {
          const perWeek = ((base.get(`${leaf}|${c.wid}`) ?? 0) * season) / 4
          for (const wd of [6, 13, 20, 27]) {
            const at = day(mi, wd, 10 + Math.floor(r() * 5))
            let want = Math.max(1, Math.round(perWeek * (0.7 + r() * 0.6)))
            for (const s of fefo(leaf, c, at)) {
              if (want <= 0) break
              const q = Math.min(want, s.qty)
              want -= q
              move(leaf, s, -q, T.consume, at)
            }
          }
          // pembuangan kecil sesekali (kalau program punya alasan)
          if (disposalReason && (mi === 5 || mi === 9) && r() < 0.4) {
            const at = day(mi, 28, 14)
            const s = fefo(leaf, c, at)[0]
            const q = s ? Math.max(1, Math.round(s.qty * 0.03)) : 0
            if (s && q > 0 && q <= s.qty)
              move(leaf, s, -q, T.disposal, at, {
                transaction_reason_id: disposalReason.id,
                status: 1,
              })
          }
        }
      }
      // 4) stock count akhir kuartal di semua entitas (selisih nol)
      if (mi % 3 === 2) {
        const at = day(mi, 28, 15)
        for (const [k, s] of stocks) {
          const ew = Number(k.split("|")[0])
          if (s.qty > 0) move(ew, s, 0, T.count, at)
        }
      }
    }

    // ===== tulis =====
    const chunk = async (table: string, rows: Row[]) => {
      for (let i = 0; i < rows.length; i += 500)
        await db
          .insertInto(table)
          .values(rows.slice(i, i + 500))
          .execute()
    }
    await chunk("ws_order_item_stocks", orderItems)
    await chunk("ws_order_histories", histories)
    await chunk("ws_transactions", trx)
    const lastAt = new Map<number, Date>()
    for (const t of trx) {
      const prev = lastAt.get(t.stock_id)
      if (!prev || t.created_at > prev) lastAt.set(t.stock_id, t.created_at)
    }
    for (const s of stocks.values()) {
      await db
        .updateTable("ws_stocks")
        .set({ qty: s.qty, updated_at: lastAt.get(s.id) ?? s.created })
        .where("id", "=", s.id)
        .execute()
    }
    console.log(
      `${prog.key} (${pid}): ${ents.length} entitas, ${vendorOf.size} relasi, ${chosen.length} material, ` +
        `${[...batches.values()].flat().length} batch, ${stocks.size} stok, ${orders} order, ${trx.length} transaksi`
    )
  }
}
