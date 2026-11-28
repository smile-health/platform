import {
  DummyDriver,
  Kysely,
  MysqlAdapter,
  MysqlIntrospector,
  MysqlQueryCompiler,
} from "kysely"
import { describe, expect, it } from "vitest"
import { AssetInventoryRepository } from "@/modules/asset-inventory/asset-inventory.repository.js"
import { AssetMonitoringDeviceRepository } from "@/modules/asset-monitoring-device/asset-monitoring-device.repository.js"
import { CommonRepository } from "@/modules/integration/common/common.repository.js"

// Query lokasi entitas harus diturunkan dari entities.location_id
// (locations.path), bukan dari kolom lama entities.province_id/regency_id/
// sub_district_id/village_id yang tidak lagi diisi saat create/update.
// Test ini hanya mengompilasi SQL (DummyDriver), tanpa database.
// asset-monitoring-temperature.repository belum bisa di-import di vitest
// (parameter wajib setelah opsional, ditolak parser oxc); query
// getEntityByProvince/Regency-nya identik dengan asset-inventory.

function createRecorder() {
  const queries: { sql: string; parameters: readonly unknown[] }[] = []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = new Kysely<any>({
    dialect: {
      createAdapter: () => new MysqlAdapter(),
      createDriver: () => new DummyDriver(),
      createIntrospector: (k) => new MysqlIntrospector(k),
      createQueryCompiler: () => new MysqlQueryCompiler(),
    },
    log: (event) => {
      if (event.level === "query") queries.push(event.query)
    },
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = { var: { trx: db } } as any
  return { c, queries }
}

const LEGACY_COLUMN =
  /`(?:e|entities)`\.`(?:province_id|regency_id|sub_district_id|village_id)`|(?<![.\w])`(?:province_id|regency_id|sub_district_id|village_id)`\s*(?:=|in|is)/i

function expectDerivedFromLocation(sql: string) {
  expect(sql).toMatch(
    /join `locations` as `loc` on `loc`\.`id` = `(?:e|entities)`\.`location_id`/
  )
  expect(sql).toContain("SUBSTRING_INDEX")
  expect(sql).not.toMatch(LEGACY_COLUMN)
}

describe("lokasi entitas diturunkan dari entities.location_id", () => {
  const assetInventory = new AssetInventoryRepository()

  it.each([
    [
      "getPermittedLendingEntitiesByProvinces",
      (c) => assetInventory.getPermittedLendingEntitiesByProvinces(c, [11, 12]),
    ],
    [
      "getPermittedLendingEntitiesByRegencies",
      (c) =>
        assetInventory.getPermittedLendingEntitiesByRegencies(
          c,
          "11",
          [1101, 1102]
        ),
    ],
    [
      "getPermittedLendingEntitiesBySubDistricts",
      (c) =>
        assetInventory.getPermittedLendingEntitiesBySubDistricts(
          c,
          "11",
          "1101",
          [110101]
        ),
    ],
    [
      "asset-inventory getEntityByProvince",
      (c) => assetInventory.getEntityByProvince(c, "11"),
    ],
    [
      "asset-inventory getEntityByRegency",
      (c) => assetInventory.getEntityByRegency(c, "1101"),
    ],
    [
      "asset-monitoring-device getEntityById",
      (c) => new AssetMonitoringDeviceRepository().getEntityById(c, 5),
    ],
    [
      "integration common findUserWithDetails",
      (c) => new CommonRepository().findUserWithDetails(c, "user-uuid"),
    ],
  ])("%s", async (_name, run) => {
    const { c, queries } = createRecorder()
    await run(c)

    expect(queries).toHaveLength(1)
    expectDerivedFromLocation(queries[0]!.sql)
  })

  it("level entitas dicek lewat loc.level, bukan kolom lama IS NULL", async () => {
    const { c, queries } = createRecorder()
    await assetInventory.getPermittedLendingEntitiesByProvinces(c, [11])

    const { sql, parameters } = queries[0]!
    expect(sql).toContain("`loc`.`level` = ?")
    expect(sql).not.toMatch(/`(?:regency_id|sub_district_id)` is null/i)
    expect(parameters).toContain(0)
  })

  it("lending by provinces tanpa provinsi tidak query ke DB", async () => {
    const { c, queries } = createRecorder()
    const result = await assetInventory.getPermittedLendingEntitiesByProvinces(
      c,
      []
    )

    expect(result).toEqual([])
    expect(queries).toHaveLength(0)
  })

  it("findUserWithDetails tidak menimpa users.village_id dengan id desa entitas", async () => {
    const { c, queries } = createRecorder()
    await new CommonRepository().findUserWithDetails(c, "user-uuid")

    const { sql } = queries[0]!
    expect(sql).toContain("`users`.`village_id`")
    expect(sql).toContain("`village`.`id` as `village_location_id`")
    expect(sql).not.toContain("as `village_id`")
  })
})
