import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fake, callsOf, silenceConsole } from '../../helpers/stubs';
import {
  coreUserName,
  parseJsonObject,
  toCoreListQuery,
} from '../../../src/application/use-cases/core-master-data/mappers';
import {
  CreateAssetTypeUseCase,
  GetAllAssetTypeUseCase,
  GetAssetTypeByIdUseCase,
  UpdateAssetTypeUseCase,
} from '../../../src/application/use-cases/core-master-data/AssetTypeUseCases';
import {
  CreateBudgetSourceUseCase,
  GetAllBudgetSourceUseCase,
  UpdateBudgetSourceUseCase,
} from '../../../src/application/use-cases/core-master-data/BudgetSourceUseCases';

silenceConsole();
const opts = { token: 'tok', lang: 'en' };

test('toCoreListQuery: limit dibulatkan ke ukuran halaman core, search jadi keyword', () => {
  assert.deepEqual(toCoreListQuery({ page: 2, limit: 20, search: ' cce ' }), { page: 2, paginate: 25, keyword: 'cce' });
  assert.deepEqual(toCoreListQuery({ limit: 500 }), { page: 1, paginate: 100 });
  assert.deepEqual(toCoreListQuery({ page: 0, limit: -1, search: '  ' }), { page: 1, paginate: 10 });
});

test('coreUserName dan parseJsonObject', () => {
  assert.equal(coreUserName({ firstname: 'Ani', lastname: 'Sari', username: 'ani' }), 'Ani Sari');
  assert.equal(coreUserName({ username: 'ani' }), 'ani');
  assert.equal(coreUserName(null), '');
  assert.deepEqual(parseJsonObject('{"a":1}'), { a: 1 });
  assert.equal(parseJsonObject('[1]'), undefined);
  assert.equal(parseJsonObject('rusak'), undefined);
});

test('GetAllAssetType memetakan baris core ke bentuk WMS beserta paginasi', async () => {
  const repo = fake({
    list: async () => ({
      data: [
        {
          id: 3,
          name: 'Kulkas',
          description: null,
          updated_at: '2026-11-01',
          user_updated_by: { firstname: 'Budi', lastname: '' },
          temperature_thresholds: [{ min_temperature: 2, max_temperature: 8 }],
        },
      ],
      page: 1,
      perPage: 10,
      total: 1,
      totalPage: 1,
    }),
  });
  const result = await new GetAllAssetTypeUseCase(repo).execute({ page: 1, limit: 10, search: 'kul' }, opts);
  assert.deepEqual(callsOf(repo, 'list')[0].args, ['asset-types', { page: 1, paginate: 10, keyword: 'kul' }, opts]);
  assert.deepEqual(result, {
    data: [
      {
        id: 3,
        name: 'Kulkas',
        description: '',
        minTemperature: '2',
        maxTemperature: '8',
        updatedAt: '2026-11-01',
        updatedBy: 'Budi',
      },
    ],
    pagination: { total: 1, pages: 1, currentPage: 1, perPage: 10 },
  });
});

test('GetAssetTypeById: null dari core -> null; updated_by objek dipakai sebagai nama', async () => {
  const none = fake({ getById: async () => null });
  assert.equal(await new GetAssetTypeByIdUseCase(none).execute(1, opts), null);
  const repo = fake({ getById: async () => ({ id: 1, name: 'A', updated_by: { username: 'admin' } }) });
  assert.equal((await new GetAssetTypeByIdUseCase(repo).execute(1, opts))?.updatedBy, 'admin');
});

test('CreateAssetType hanya mengirim name dan description ke core', async () => {
  const repo = fake({ create: async () => ({ id: 9 }) });
  await new CreateAssetTypeUseCase(repo).execute({ name: 'X', description: undefined }, opts);
  assert.deepEqual(callsOf(repo, 'create')[0].args, ['asset-types', { name: 'X', description: null }, opts]);
});

test('UpdateAssetType mempertahankan klasifikasi dan threshold yang ada di core', async () => {
  const current = {
    id: 4,
    name: 'Lama',
    is_cce: 1,
    is_warehouse: 0,
    is_cce_warehouse: 0,
    is_temperature_adjustable: 1,
    temperature_thresholds: [{ temperature_threshold_id: 7 }],
    humidity_thresholds: [{ humidity_threshold_id: 2 }, { humidity_threshold_id: 3 }],
    external_properties: '{"code":"K1"}',
  };
  const repo = fake({ getById: async () => current, update: async () => undefined });
  const view = await new UpdateAssetTypeUseCase(repo).execute(4, { name: 'Baru', description: 'd' }, opts);
  assert.deepEqual(callsOf(repo, 'update')[0].args, [
    'asset-types',
    4,
    {
      name: 'Baru',
      description: 'd',
      is_cce: 1,
      is_warehouse: 0,
      is_cce_warehouse: 0,
      is_temperature_adjustable: 1,
      temperature_thresholds: [{ id: 7 }],
      humidity_thresholds: [{ id: 2 }],
      external_properties: { code: 'K1' },
    },
    opts,
  ]);
  assert.equal(view?.id, 4);

  const missing = fake({ getById: async () => null });
  assert.equal(await new UpdateAssetTypeUseCase(missing).execute(4, { name: 'x' }, opts), null);
  assert.equal(callsOf(missing, 'update').length, 0);
});

test('BudgetSource: list, create tidak dibatasi program, update tanpa program_ids', async () => {
  const repo = fake({
    list: async () => ({ data: [{ id: 1, name: 'APBN', user_updated_by: { username: 'u' } }], page: 1, perPage: 10, total: 1, totalPage: 1 }),
    create: async (_r: string, body: any) => ({ id: 2, ...body }),
    getById: async () => ({ id: 2, name: 'APBD', is_restricted: 1 }),
    update: async () => undefined,
  });
  const list = await new GetAllBudgetSourceUseCase(repo).execute({}, opts);
  assert.equal(list.data[0].updatedBy, 'u');
  assert.equal(callsOf(repo, 'list')[0].args[0], 'budget-sources');

  const created = await new CreateBudgetSourceUseCase(repo).execute({ name: 'APBD' }, opts);
  assert.deepEqual(callsOf(repo, 'create')[0].args[1], { name: 'APBD', description: null, is_restricted: 0 });
  assert.equal(created.id, 2);

  await new UpdateBudgetSourceUseCase(repo).execute(2, { name: 'APBD 2', description: 'x' }, opts);
  assert.deepEqual(callsOf(repo, 'update')[0].args[2], { name: 'APBD 2', description: 'x', is_restricted: 1 });
});
