import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { silenceConsole } from '../../helpers/stubs';
import redis from '../../../src/infrastructure/cache/redis.client';
import { makeReq, makeRes, stubUseCases, tick } from '../../helpers/controllerHarness';

silenceConsole();
afterEach(() => mock.restoreAll());
after(() => redis.disconnect());

// ---- assetDongleController
const ctl0 = () => import('../../../src/interfaces/http/controllers/assetDongleController');
import GetAllAssetDongleUseCase_0 from '../../../src/application/use-cases/asset-dongle/GetAllAssetDongle';
import CreateAssetDongleUseCase_0 from '../../../src/application/use-cases/asset-dongle/CreateAssetDongle';
import DeleteAssetDongleUseCase_0 from '../../../src/application/use-cases/asset-dongle/DeleteAssetDongle';

test('assetDongleController.getAllAssetDongle: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllAssetDongle } = await ctl0();
  const classes = [GetAllAssetDongleUseCase_0];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllAssetDongle(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetDongleController.createAssetDongle: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createAssetDongle } = await ctl0();
  const classes = [CreateAssetDongleUseCase_0];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createAssetDongle(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetDongleController.deleteAssetDongle: use case sukses -> res.success; gagal -> res.error', async () => {
  const { deleteAssetDongle } = await ctl0();
  const classes = [DeleteAssetDongleUseCase_0];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await deleteAssetDongle(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await deleteAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await deleteAssetDongle(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- assetManufacturerController
const ctl1 = () => import('../../../src/interfaces/http/controllers/assetManufacturerController');
import CreateAssetManufacturer_1 from '../../../src/application/use-cases/asset-manufacturer/CreateAssetManufacturer';
import GetAllAssetManufacturerUseCase_1 from '../../../src/application/use-cases/asset-manufacturer/GetAllAssetManufacturer';
import GetAssetManufacturer_1 from '../../../src/application/use-cases/asset-manufacturer/GetAssetManufacturer';
import UpdateAssetManufacturer_1 from '../../../src/application/use-cases/asset-manufacturer/UpdateAssetManufacturer';
import DeleteAsetManufacturer_1 from '../../../src/application/use-cases/asset-manufacturer/DeleteAsetManufacturer';

test('assetManufacturerController.createAssetManufacturer: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createAssetManufacturer } = await ctl1();
  const classes = [CreateAssetManufacturer_1];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createAssetManufacturer(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createAssetManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createAssetManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetManufacturerController.getAllAssetManufacturers: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllAssetManufacturers } = await ctl1();
  const classes = [GetAllAssetManufacturerUseCase_1];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllAssetManufacturers(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllAssetManufacturers(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllAssetManufacturers(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetManufacturerController.getAssetManufacturerById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAssetManufacturerById } = await ctl1();
  const classes = [GetAssetManufacturer_1];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAssetManufacturerById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAssetManufacturerById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAssetManufacturerById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetManufacturerController.updateAsetManufacturer: use case sukses -> res.success; gagal -> res.error', async () => {
  const { updateAsetManufacturer } = await ctl1();
  const classes = [UpdateAssetManufacturer_1];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await updateAsetManufacturer(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await updateAsetManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await updateAsetManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetManufacturerController.deleteManufacturer: use case sukses -> res.success; gagal -> res.error', async () => {
  const { deleteManufacturer } = await ctl1();
  const classes = [DeleteAsetManufacturer_1];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await deleteManufacturer(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await deleteManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await deleteManufacturer(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- assetModelController
const ctl2 = () => import('../../../src/interfaces/http/controllers/assetModelController');
import GetAllAssetModelByIdUseCase_2 from '../../../src/application/use-cases/asset-model/GetAllAssetModel';
import GetAssetModelByIdUseCase_2 from '../../../src/application/use-cases/asset-model/GetAssetModel';
import CreateAssetModel_2 from '../../../src/application/use-cases/asset-model/CreateAssetModel';
import UpdateAssetModelUseCase_2 from '../../../src/application/use-cases/asset-model/UpdateAssetModel';
import DeleteAssetModelUseCase_2 from '../../../src/application/use-cases/asset-model/DeleteAssetModel';

test('assetModelController.getAllAssetModels: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllAssetModels } = await ctl2();
  const classes = [GetAllAssetModelByIdUseCase_2];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllAssetModels(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllAssetModels(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllAssetModels(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetModelController.getAssetModelById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAssetModelById } = await ctl2();
  const classes = [GetAssetModelByIdUseCase_2];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAssetModelById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAssetModelById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAssetModelById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetModelController.createAssetModel: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createAssetModel } = await ctl2();
  const classes = [CreateAssetModel_2];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createAssetModel(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetModelController.updateAssetModel: use case sukses -> res.success; gagal -> res.error', async () => {
  const { updateAssetModel } = await ctl2();
  const classes = [UpdateAssetModelUseCase_2];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await updateAssetModel(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await updateAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await updateAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('assetModelController.deleteAssetModel: use case sukses -> res.success; gagal -> res.error', async () => {
  const { deleteAssetModel } = await ctl2();
  const classes = [DeleteAssetModelUseCase_2];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await deleteAssetModel(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await deleteAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await deleteAssetModel(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- entitySettingsController
const ctl3 = () => import('../../../src/interfaces/http/controllers/entitySettingsController');
import GetEntitySettings_3 from '../../../src/application/use-cases/entity-settings/GetEntitySettings';
import CreateEntitySettingUseCase_3 from '../../../src/application/use-cases/entity-settings/CreateEntitySettings';
import GetAllEntitySettingsUseCase_3 from '../../../src/application/use-cases/entity-settings/GetAllEntitySettings';
import UpdateEntitySettingsUseCase_3 from '../../../src/application/use-cases/entity-settings/UpdateEntitySettings';
import DeleteEntitySettingsUseCase_3 from '../../../src/application/use-cases/entity-settings/DeleteEntitySetings';

test('entitySettingsController.getEntitySettingsById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getEntitySettingsById } = await ctl3();
  const classes = [GetEntitySettings_3];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getEntitySettingsById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getEntitySettingsById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getEntitySettingsById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('entitySettingsController.createEntitySettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createEntitySettings } = await ctl3();
  const classes = [CreateEntitySettingUseCase_3];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createEntitySettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('entitySettingsController.getAllEntitySettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllEntitySettings } = await ctl3();
  const classes = [GetAllEntitySettingsUseCase_3];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllEntitySettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('entitySettingsController.updateEntitySettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { updateEntitySettings } = await ctl3();
  const classes = [UpdateEntitySettingsUseCase_3];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await updateEntitySettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await updateEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await updateEntitySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('entitySettingsController.deleteEntitiySettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { deleteEntitiySettings } = await ctl3();
  const classes = [DeleteEntitySettingsUseCase_3];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- globalSettingsController
const ctl4 = () => import('../../../src/interfaces/http/controllers/globalSettingsController');
import GetGlobalSettings_4 from '../../../src/application/use-cases/global-settings/GetGlobalSettings';
import CreateEntitySettingUseCase_4 from '../../../src/application/use-cases/global-settings/CreateGlobalSettings';
import GetAllGlobalSettingsUseCase_4 from '../../../src/application/use-cases/global-settings/GetAllGlobalSettings';
import UpdateGlobalSettingsUseCase_4 from '../../../src/application/use-cases/global-settings/UpdateGlobalSettings';
import DeleteGlobalSettingsUseCase_4 from '../../../src/application/use-cases/global-settings/DeleteGlobalSettings';

test('globalSettingsController.getGlobalSettingsById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getGlobalSettingsById } = await ctl4();
  const classes = [GetGlobalSettings_4];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getGlobalSettingsById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getGlobalSettingsById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getGlobalSettingsById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('globalSettingsController.createGlobalSettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createGlobalSettings } = await ctl4();
  const classes = [CreateEntitySettingUseCase_4];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createGlobalSettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('globalSettingsController.getAllGlobalSettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllGlobalSettings } = await ctl4();
  const classes = [GetAllGlobalSettingsUseCase_4];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllGlobalSettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('globalSettingsController.updateGlobalSettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { updateGlobalSettings } = await ctl4();
  const classes = [UpdateGlobalSettingsUseCase_4];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await updateGlobalSettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await updateGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await updateGlobalSettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('globalSettingsController.deleteEntitiySettings: use case sukses -> res.success; gagal -> res.error', async () => {
  const { deleteEntitiySettings } = await ctl4();
  const classes = [DeleteGlobalSettingsUseCase_4];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await deleteEntitiySettings(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- healthcareAssetController
const ctl5 = () => import('../../../src/interfaces/http/controllers/healthcareAssetController');
import CreateHealthcareUseCase_5 from '../../../src/application/use-cases/healthcare-asset/CreateHealthcareAsset';
import GetHealthcareAssetById_5 from '../../../src/application/use-cases/healthcare-asset/GetHealthcareAsset';
import GetActiveHealthcareWasteScaleAssetsUseCase_5 from '../../../src/application/use-cases/healthcare-asset/GetActiveHealthcareWasteScaleAssets';
import UpdateHealthcareAssetUseCase_5 from '../../../src/application/use-cases/healthcare-asset/UpdateHealthcareAsset';

test('healthcareAssetController.createHealthcareAsset: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createHealthcareAsset } = await ctl5();
  const classes = [CreateHealthcareUseCase_5];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createHealthcareAsset(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createHealthcareAsset(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createHealthcareAsset(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('healthcareAssetController.getHealthcareAssetById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getHealthcareAssetById } = await ctl5();
  const classes = [GetHealthcareAssetById_5];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getHealthcareAssetById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getHealthcareAssetById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getHealthcareAssetById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('healthcareAssetController.getActiveHealthcareWasteScaleAssets: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getActiveHealthcareWasteScaleAssets } = await ctl5();
  const classes = [GetActiveHealthcareWasteScaleAssetsUseCase_5];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getActiveHealthcareWasteScaleAssets(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getActiveHealthcareWasteScaleAssets(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getActiveHealthcareWasteScaleAssets(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('healthcareAssetController.updateHealthcareAsset: use case sukses -> res.success; gagal -> res.error', async () => {
  const { updateHealthcareAsset } = await ctl5();
  const classes = [UpdateHealthcareAssetUseCase_5];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await updateHealthcareAsset(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await updateHealthcareAsset(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await updateHealthcareAsset(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- healthcareFacilityAssetActivityController
const ctl6 = () => import('../../../src/interfaces/http/controllers/healthcareFacilityAssetActivityController');
import CreateHealthcareFacilityAssetActivityUseCase_6 from '../../../src/application/use-cases/healthcare-facility-asset-activity/CreateHealthcareFacilityAssetActivity';
import GetHealthcareFacilityAssetActivity_6 from '../../../src/application/use-cases/healthcare-facility-asset-activity/GetHealthcareFacilityAssetActivity';

test('healthcareFacilityAssetActivityController.createHealthcareFacilityAssetActivity: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createHealthcareFacilityAssetActivity } = await ctl6();
  const classes = [CreateHealthcareFacilityAssetActivityUseCase_6];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createHealthcareFacilityAssetActivity(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createHealthcareFacilityAssetActivity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createHealthcareFacilityAssetActivity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('healthcareFacilityAssetActivityController.getAllHealthcareFacilityAssetActivity: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllHealthcareFacilityAssetActivity } = await ctl6();
  const classes = [GetHealthcareFacilityAssetActivity_6];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllHealthcareFacilityAssetActivity(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllHealthcareFacilityAssetActivity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllHealthcareFacilityAssetActivity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- regionController
const ctl7 = () => import('../../../src/interfaces/http/controllers/regionController');
import GetRegion_7 from '../../../src/application/use-cases/region/GetRegion';
import GetValidationDistanceLimit_7 from '../../../src/application/use-cases/region/GetDistanceLimit';

test('regionController.getRegionById: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getRegionById } = await ctl7();
  const classes = [GetRegion_7];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getRegionById(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getRegionById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getRegionById(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- speedEntityController
const ctl8 = () => import('../../../src/interfaces/http/controllers/speedEntityController');
import GetAllSpeedEntities_8 from '../../../src/application/use-cases/speed/GetAllSpeedEntities';
import GetSpeedEntityByNib_8 from '../../../src/application/use-cases/speed/GetSpeedEntityByNib';

test('speedEntityController.getAllSpeedEntities: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllSpeedEntities } = await ctl8();
  const classes = [GetAllSpeedEntities_8];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllSpeedEntities(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllSpeedEntities(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllSpeedEntities(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('speedEntityController.getSpeedEntityByNib: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getSpeedEntityByNib } = await ctl8();
  const classes = [GetSpeedEntityByNib_8];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getSpeedEntityByNib(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getSpeedEntityByNib(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getSpeedEntityByNib(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- userFcmTokenController
const ctl9 = () => import('../../../src/interfaces/http/controllers/userFcmTokenController');
import GetUserFcmTokenUseCase_9 from '../../../src/application/use-cases/user-fcm-token/GetByIdentity';
import CreateOrUpdateUserFcmTokenUseCase_9 from '../../../src/application/use-cases/user-fcm-token/CreateOrUpdate';

test('userFcmTokenController.getOneByIdentity: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getOneByIdentity } = await ctl9();
  const classes = [GetUserFcmTokenUseCase_9];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getOneByIdentity(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getOneByIdentity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getOneByIdentity(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

test('userFcmTokenController.createOrUpdateFcmToken: use case sukses -> res.success; gagal -> res.error', async () => {
  const { createOrUpdateFcmToken } = await ctl9();
  const classes = [CreateOrUpdateUserFcmTokenUseCase_9];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await createOrUpdateFcmToken(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await createOrUpdateFcmToken(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await createOrUpdateFcmToken(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- userRoleController
const ctl10 = () => import('../../../src/interfaces/http/controllers/userRoleController');
import GetUserRole_10 from '../../../src/application/use-cases/user-role/GetUserRole';

test('userRoleController.getAllUserRole: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllUserRole } = await ctl10();
  const classes = [GetUserRole_10];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllUserRole(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllUserRole(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllUserRole(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});

// ---- wasteStatusController
const ctl11 = () => import('../../../src/interfaces/http/controllers/wasteStatusController');
import GetAllWasteStatusUseCase_11 from '../../../src/application/use-cases/waste-status/GetAllUseCase';

test('wasteStatusController.getAllWasteStatus: use case sukses -> res.success; gagal -> res.error', async () => {
  const { getAllWasteStatus } = await ctl11();
  const classes = [GetAllWasteStatusUseCase_11];
  stubUseCases(classes, 'ok');
  let req = makeReq(); let res = makeRes();
  await getAllWasteStatus(req, res); await tick();
  assert.equal(res.events.filter(e => e.k === 'success').length, 1, JSON.stringify(res.events));
  assert.equal(res.events.filter(e => e.k === 'error').length, 0);
  mock.restoreAll();
  const boom = new Error('boom');
  stubUseCases(classes, 'reject', boom);
  req = makeReq(); res = makeRes();
  await getAllWasteStatus(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  stubUseCases(classes, 'reject', 42);
  req = makeReq(); res = makeRes();
  await getAllWasteStatus(req, res); await tick();
  assert.deepEqual(res.events.map(e => e.k), ['error']);
  assert.equal(res.events[0].args[0], 't:common.server-error');
});
