import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { silenceConsole } from '../../helpers/stubs';
import redis from '../../../src/infrastructure/cache/redis.client';
import { makeRes } from '../../helpers/controllerHarness';
import { spyExecute, plainReq } from '../../helpers/useCaseSpy';
import { CoreApiError } from '../../../src/shared/utils/coreApiError';
import {
  GetAllAssetTypeUseCase,
  GetAssetTypeByIdUseCase,
  UpdateAssetTypeUseCase,
  CreateAssetTypeUseCase,
} from '../../../src/application/use-cases/core-master-data/AssetTypeUseCases';
import {
  GetAllBudgetSourceUseCase,
  GetBudgetSourceByIdUseCase,
} from '../../../src/application/use-cases/core-master-data/BudgetSourceUseCases';

silenceConsole();
afterEach(() => mock.restoreAll());
after(() => redis.disconnect());

const ctrl = () => import('../../../src/interfaces/http/controllers/coreMasterDataController');

test('getAllAssetType meneruskan page/limit/search dan token pemanggil', async () => {
  const { getAllAssetType } = await ctrl();
  const calls = spyExecute(GetAllAssetTypeUseCase, () => ({ data: [], pagination: { total: 0 } }));
  const res = makeRes();
  await getAllAssetType(plainReq({ query: { page: '2', limit: '25', search: 'cce' } }), res);
  assert.deepEqual(calls[0], [{ page: 2, limit: 25, search: 'cce' }, { token: 'tok', lang: 'en' }]);
  assert.equal(res.events[0].k, 'success');
});

test('tanpa token -> 422, use case tidak dipanggil', async () => {
  const { getAllBudgetSource } = await ctrl();
  const calls = spyExecute(GetAllBudgetSourceUseCase, () => ({}));
  const res = makeRes();
  await getAllBudgetSource(plainReq({ headers: {} }), res);
  assert.equal(calls.length, 0);
  assert.equal(res.events[0].k, 'fail');
  assert.deepEqual(res.events[0].args[1], { isValidationError: true });
});

test('get by id: id tidak valid atau tidak ada di core -> 404', async () => {
  const { getAssetTypeById, getBudgetSourceById } = await ctrl();
  spyExecute(GetAssetTypeByIdUseCase, () => null);
  spyExecute(GetBudgetSourceByIdUseCase, () => ({ id: 3 }));
  for (const id of ['abc', '5']) {
    const res = makeRes();
    await getAssetTypeById(plainReq({ params: { id } }), res);
    assert.deepEqual(res.events[0].args[1], { isNotFoundError: true });
  }
  const res = makeRes();
  await getBudgetSourceById(plainReq({ params: { id: '3' } }), res);
  assert.deepEqual(res.events[0], { k: 'success', args: [{ id: 3 }] });
});

test('error core: 4xx diteruskan, 401 jadi unauthorized, 5xx jadi 502', async () => {
  const { updateAssetType, createAssetType } = await ctrl();
  const cases: Array<[unknown, any]> = [
    [new CoreApiError(422, { errors: { name: ['exist'] } }), { k: 'fail', args: [{ errors: { name: ['exist'] } }, { statusCode: 422 }] }],
    [new CoreApiError(401, {}), { k: 'fail', args: ['Invalid or expired token', { isUnauthorizedError: true }] }],
    [new CoreApiError(503, {}), { k: 'error', args: ['SMILE core responded 503', { statusCode: 502 }] }],
  ];
  for (const [err, expected] of cases) {
    mock.restoreAll();
    spyExecute(UpdateAssetTypeUseCase, () => err);
    const res = makeRes();
    await updateAssetType(plainReq({ params: { id: '1' }, body: { name: 'x' } }), res);
    assert.deepEqual(res.events[0], expected);
  }
  mock.restoreAll();
  spyExecute(CreateAssetTypeUseCase, () => ({ id: 1 }));
  const res = makeRes();
  await createAssetType(plainReq({ body: { name: 'x' } }), res);
  assert.deepEqual(res.events[0], { k: 'success', args: [{ id: 1 }, { statusCode: 201 }] });
});
