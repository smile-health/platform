import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import UsersRepositoryImpl from '../../src/infrastructure/database/repositories/UsersRepositoryImpl';
import UsersModel from '../../src/infrastructure/database/models/UsersModel';

// PIC1060-16851: filter entityTypeId harus diterapkan ke entitas user (join entities),
// bukan ke tabel users yang tidak punya kolom entity_type_id.

afterEach(() => mock.restoreAll());

type Options = { where: Record<string, unknown>; include: Array<Record<string, any>> };

function captureUserQueries() {
  const counts: Options[] = [];
  const finds: Options[] = [];
  mock.method(UsersModel, 'count', async (opts: Options) => {
    counts.push(opts);
    return 0;
  });
  mock.method(UsersModel, 'findAll', async (opts: Options) => {
    finds.push(opts);
    return [];
  });
  return { counts, finds };
}

function entityInclude(opts: Options) {
  return opts.include.find((i) => i.as === 'entity')!;
}

test('PIC1060-16851: entityTypeId memfilter entities.entity_type_id, bukan users', async () => {
  const { counts, finds } = captureUserQueries();

  await new UsersRepositoryImpl().getAllUsers(10, 1, 1);

  for (const opts of [counts[0], finds[0]]) {
    assert.ok(!('entity_type_id' in opts.where), 'users WHERE tidak boleh berisi entity_type_id');
    const entity = entityInclude(opts);
    assert.equal(entity.required, true);
    assert.deepEqual(entity.where, { entity_type_id: 1 });
  }
});

test('PIC1060-16851: tanpa entityTypeId, join entity tetap opsional', async () => {
  const { finds } = captureUserQueries();

  await new UsersRepositoryImpl().getAllUsers(10, 1);

  const entity = entityInclude(finds[0]);
  assert.equal(entity.required, false);
  assert.equal(entity.where, undefined);
});

test('PIC1060-16851: error DB tidak membocorkan pesan SQL', async () => {
  mock.method(UsersModel, 'count', async () => 0);
  mock.method(UsersModel, 'findAll', async () => {
    throw new Error("Unknown column 'UsersModel.entity_type_id' in 'where clause'");
  });
  mock.method(console, 'error', () => {});

  await assert.rejects(new UsersRepositoryImpl().getAllUsers(10, 1, 1), {
    message: 'Failed to fetch Users',
  });
});
