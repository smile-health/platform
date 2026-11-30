import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { sequelize } from '../../src/infrastructure/database/db.connection';
import redis from '../../src/infrastructure/cache/redis.client';
import WasteBagRepositoryImpl from '../../src/infrastructure/database/repositories/WasteBagRepositoryImpl';
import WasteBagTransportationExternalGroupImpl from '../../src/infrastructure/database/repositories/WasteBagTransportExternalGroupImpl';
import ManualScaleRequestRepositoryImpl from '../../src/infrastructure/database/repositories/ManualScaleRequestRepositoryImpl';
import ManualScaleRequestModel from '../../src/infrastructure/database/models/ManualScaleRequestModel';

// ISU-REG-03: pengangkut goverment harus melihat grup TPA (5EX) dan Bank Sampah (6EX).
// ISU-REG-04: isTreated/isDisposed/isActive=false harus menyaring = 0, bukan diabaikan.

afterEach(() => mock.restoreAll());
// Repository ikut meng-import client redis; tutup supaya proses test bisa selesai.
after(() => redis.disconnect());

type Captured = { sql: string; replacements: Record<string, unknown> };

function captureQueries(): Captured[] {
  const calls: Captured[] = [];
  mock.method(
    sequelize,
    'query',
    async (sql: string, opts: { replacements?: Record<string, unknown> }) => {
      calls.push({ sql, replacements: opts?.replacements ?? {} });
      return [];
    },
  );
  return calls;
}

async function listTransportGroups(role: string): Promise<Captured> {
  const calls = captureQueries();
  await new WasteBagTransportationExternalGroupImpl().getAllWasteTransportExternalGroup(
    10,
    1,
    'token',
    role,
    99,
    undefined,
    undefined,
    'TRANSPORTATION_REQUEST_CREATED',
    'IN_TRANSIT',
  );
  return calls[0];
}

function disposalValues(c: Captured): unknown[] {
  return Object.entries(c.replacements)
    .filter(([k]) => k.startsWith('disposalMethodValue'))
    .map(([, v]) => v);
}

test('ISU-REG-03: operator_goverment mencocokkan TRANSPORTER_GOVERNMENT dan ..._WASTE_BANK', async () => {
  const count = await listTransportGroups('operator_goverment');
  assert.deepEqual(disposalValues(count), [
    'TRANSPORTER_GOVERNMENT',
    'TRANSPORTER_GOVERNMENT_WASTE_BANK',
  ]);
  assert.ok(count.sql.includes(' > 0 OR FIND_IN_SET(:disposalMethodValue1,'));
});

test('ISU-REG-03: role lain tetap satu metode persis', async () => {
  assert.deepEqual(disposalValues(await listTransportGroups('operator_recycler')), [
    'TRANSPORTER_RECYCLER',
  ]);
  assert.deepEqual(disposalValues(await listTransportGroups('operator_waste_bank')), [
    'TRANSPORTER_GOVERNMENT_WASTE_BANK',
  ]);
});

/** Nama parameter fungsi, supaya argumen posisional tidak memakai indeks yang di-hardcode. */
function paramNames(fn: (...a: never[]) => unknown): string[] {
  const src = fn.toString();
  return src
    .slice(src.indexOf('(') + 1, src.indexOf(')'))
    .split(',')
    .map((p) => p.trim().split(/[\s=:]/)[0])
    .filter(Boolean);
}

/** Panggil fungsi posisional dengan argumen bernama; parameter lain undefined. */
function argsByName(fn: (...a: never[]) => unknown, named: Record<string, unknown>): unknown[] {
  const names = paramNames(fn);
  const args: unknown[] = new Array(names.length).fill(undefined);
  for (const [name, value] of Object.entries(named)) {
    const i = names.indexOf(name);
    assert.ok(i >= 0, `parameter ${name} tidak ada di ${fn.name}`);
    args[i] = value;
  }
  return args;
}

async function listWasteBags(isTreated?: boolean, isDisposed?: boolean): Promise<Captured> {
  const calls = captureQueries();
  const repo = new WasteBagRepositoryImpl();
  const fn = repo.getAllWasteBag as unknown as (...a: unknown[]) => Promise<unknown>;
  const args = argsByName(fn, {
    limit: 10,
    page: 1,
    isTreated,
    isDisposed,
    entityTag: 'hospital',
    entityId: 5,
  });
  await fn.apply(repo, args);
  return calls[0];
}

test('ISU-REG-04: isTreated/isDisposed=false menyaring = 0', async () => {
  const { sql, replacements } = await listWasteBags(false, false);
  assert.match(sql, /wb\.is_treated = :isTreated/);
  assert.match(sql, /wb\.is_disposed = :isDisposed/);
  assert.equal(replacements.isTreated, 0);
  assert.equal(replacements.isDisposed, 0);
});

test('ISU-REG-04: isTreated/isDisposed=true menyaring = 1', async () => {
  const { sql, replacements } = await listWasteBags(true, true);
  assert.match(sql, /wb\.is_treated = :isTreated/);
  assert.match(sql, /wb\.is_disposed = :isDisposed/);
  assert.equal(replacements.isTreated, 1);
  assert.equal(replacements.isDisposed, 1);
});

test('ISU-REG-04: parameter tidak dikirim berarti tanpa filter', async () => {
  const { sql, replacements } = await listWasteBags(undefined, undefined);
  assert.doesNotMatch(sql, /wb\.is_treated/);
  assert.doesNotMatch(sql, /wb\.is_disposed/);
  assert.ok(!('isTreated' in replacements));
  assert.ok(!('isDisposed' in replacements));
});

async function manualScaleWhere(isActive?: boolean): Promise<Record<string, unknown>> {
  let where: Record<string, unknown> = {};
  mock.method(
    ManualScaleRequestModel,
    'findAndCountAll',
    async (opts: { where: Record<string, unknown> }) => {
      where = opts.where;
      return { count: 0, rows: [] };
    },
  );
  await new ManualScaleRequestRepositoryImpl().getAllManualRequest(
    10,
    1,
    'token',
    undefined,
    undefined,
    isActive,
  );
  return where;
}

test('ISU-REG-04: manual-scale isActive=false menyaring is_active = false', async () => {
  assert.equal((await manualScaleWhere(false)).isActive, false);
});

test('ISU-REG-04: manual-scale isActive=true menyaring is_active = true', async () => {
  assert.equal((await manualScaleWhere(true)).isActive, true);
});

test('ISU-REG-04: manual-scale tanpa isActive berarti tanpa filter', async () => {
  assert.ok(!('isActive' in (await manualScaleWhere(undefined))));
});
