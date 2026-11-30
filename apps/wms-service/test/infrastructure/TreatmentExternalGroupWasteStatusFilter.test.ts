import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { sequelize } from '../../src/infrastructure/database/db.connection';
import redis from '../../src/infrastructure/cache/redis.client';
import WasteTreatmentExternalGroupImpl from '../../src/infrastructure/database/repositories/WasteTreatmentExternalGroupImpl';
import { parseStringList } from '../../src/shared/utils/parseStringList';

// Filter status bag di GET /api/v1/waste-treatment-external-group harus jalan di query,
// sebelum LIMIT/OFFSET, supaya pagination sesuai dengan data yang tampil di mobile.

afterEach(() => mock.restoreAll());
after(() => redis.disconnect());

function captureSql(): string[] {
  const calls: string[] = [];
  mock.method(sequelize, 'query', async (sql: string) => {
    calls.push(sql);
    return [];
  });
  return calls;
}

async function listGroups(wasteStatus?: string[], excludeWasteStatus?: string[]): Promise<string[]> {
  const calls = captureSql();
  await new WasteTreatmentExternalGroupImpl()
    .getAllWasteTreatmentExternalGroup(
      10,
      1,
      'token',
      99,
      undefined,
      undefined,
      'READY_FOR_TREATMENT',
      undefined,
      undefined,
      wasteStatus,
      excludeWasteStatus,
    )
    .catch(() => undefined); // mock tidak mengembalikan hasil count yang valid
  // calls[0] = lookup id klasifikasi; sisanya query list grup (count + data)
  return calls.slice(1);
}

function groupQueries(calls: string[]): string[] {
  const queries = calls.filter((sql) => sql.includes('`waste_treatment_external_group`'));
  assert.ok(queries.length > 0, 'query list grup harus terpanggil');
  return queries;
}

test('excludeWasteStatus memasang NOT EXISTS di semua query list grup (count dan data)', async () => {
  const queries = groupQueries(await listGroups(undefined, ['IN_THIRD_PARTY_STORAGE', 'DISPOSED']));
  for (const sql of queries) {
    assert.match(
      sql,
      /NOT EXISTS \(SELECT 1 FROM `waste_bag` AS `excluded_bag` WHERE `excluded_bag`\.`waste_treatment_external_group_id` = `WasteTreatmentExternalGroupModel`\.`id` AND `excluded_bag`\.`deleted_at` IS NULL AND `excluded_bag`\.`waste_status` IN \('IN_THIRD_PARTY_STORAGE', 'DISPOSED'\)\)/,
    );
  }
});

test('NOT EXISTS ikut di subquery sebelum LIMIT, bukan setelahnya', async () => {
  const data = groupQueries(await listGroups(undefined, ['IN_THIRD_PARTY_STORAGE'])).find((sql) =>
    sql.includes('LIMIT'),
  );
  assert.ok(data, 'query data dengan LIMIT harus ada');
  assert.ok(data.indexOf('NOT EXISTS') < data.indexOf('LIMIT'));
});

test('tanpa excludeWasteStatus tidak ada NOT EXISTS', async () => {
  for (const sql of groupQueries(await listGroups())) {
    assert.ok(!sql.includes('NOT EXISTS'));
  }
});

test('excludeWasteStatus di-escape, tidak bisa menyisipkan SQL', async () => {
  const queries = groupQueries(await listGroups(undefined, ["X') OR 1=1 -- "]));
  for (const sql of queries) {
    assert.ok(sql.includes("IN ('X\\') OR 1=1 -- ')"));
  }
});

test('wasteStatus menerima beberapa nilai (IN)', async () => {
  const queries = groupQueries(await listGroups(['IN_THIRD_PARTY_STORAGE', 'COLLECTED']));
  for (const sql of queries) {
    assert.ok(sql.includes("`waste_status` IN ('IN_THIRD_PARTY_STORAGE', 'COLLECTED')"));
  }
});

test('urutan stabil: created_at DESC lalu id DESC', async () => {
  const data = groupQueries(await listGroups()).find((sql) => sql.includes('LIMIT'));
  assert.ok(data);
  assert.match(data, /ORDER BY `WasteTreatmentExternalGroupModel`\.`created_at` DESC, `WasteTreatmentExternalGroupModel`\.`id` DESC/);
});

test('parseStringList: pisah koma, trim, buang kosong dan duplikat', () => {
  assert.deepEqual(parseStringList(' A, B,,A ,'), ['A', 'B']);
  assert.deepEqual(parseStringList(''), []);
  assert.deepEqual(parseStringList(undefined), []);
  assert.deepEqual(parseStringList(['A', 'B']), []);
});
