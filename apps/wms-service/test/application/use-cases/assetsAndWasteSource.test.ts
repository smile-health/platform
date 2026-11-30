import { test } from 'node:test';
import assert from 'node:assert/strict';
import CreateAssetModelUseCase from '../../../src/application/use-cases/asset-model/CreateAssetModel';
import DeleteAssetModelUseCase from '../../../src/application/use-cases/asset-model/DeleteAssetModel';
import GetAllAssetModelByIdUseCase from '../../../src/application/use-cases/asset-model/GetAllAssetModel';
import GetAssetModelByIdUseCase from '../../../src/application/use-cases/asset-model/GetAssetModel';
import UpdateAssetModelUseCase from '../../../src/application/use-cases/asset-model/UpdateAssetModel';
import CreateAssetManufactureUseCase from '../../../src/application/use-cases/asset-manufacturer/CreateAssetManufacturer';
import DeleteAssetManufacturerUseCase from '../../../src/application/use-cases/asset-manufacturer/DeleteAsetManufacturer';
import GetAllAssetManufacturerUseCase from '../../../src/application/use-cases/asset-manufacturer/GetAllAssetManufacturer';
import GetAssetManufacturerUseCase from '../../../src/application/use-cases/asset-manufacturer/GetAssetManufacturer';
import UpdateAssetManufactureUseCase from '../../../src/application/use-cases/asset-manufacturer/UpdateAssetManufacturer';
import DeleteAssetDongleUseCase from '../../../src/application/use-cases/asset-dongle/DeleteAssetDongle';
import GetAllAssetDongleUseCase from '../../../src/application/use-cases/asset-dongle/GetAllAssetDongle';
import CreateWasteSourceUseCase from '../../../src/application/use-cases/waste-source/CreateWasteSource';
import DeleteWasteSourceUseCase from '../../../src/application/use-cases/waste-source/DeleteWasteSource';
import GetAllWasteSourceUseCase from '../../../src/application/use-cases/waste-source/GetAllWasteSource';
import GetWasteSourceUseCase from '../../../src/application/use-cases/waste-source/GetWasteSource';
import UpdateIsActiveWasteSourceUseCase from '../../../src/application/use-cases/waste-source/UpdateIsActiveWasteSource';
import UpdateWasteSourceUseCase from '../../../src/application/use-cases/waste-source/UpdateWasteSource';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

// ---------- asset model ----------
const mfr = fake({ getAssetManufacturerById: async () => ({ id: 1 }) });
const noMfr = () => fake({ getAssetManufacturerById: async () => null });

test('AssetModel create: unknown manufacturer -> NOT_FOUND_MANUFACTURER; success persists entity', async () => {
  const repo = fake();
  assert.equal(await new CreateAssetModelUseCase(repo, noMfr()).execute({ manufacturerId: 1 } as any), 'NOT_FOUND_MANUFACTURER');
  assert.equal(repo.calls.length, 0);
  const res: any = await new CreateAssetModelUseCase(repo, mfr).execute({ name: 'M1', description: 'd', createdBy: 'u', assetType: 'SCALE', manufacturerId: 1 } as any);
  assert.equal(res.name, 'M1');
  assert.equal(res.updatedBy, 'u');
  assert.equal(callsOf(repo, 'createAssetModel')[0].args[0], res);
  await rejects(new CreateAssetModelUseCase(repo, fake({ getAssetManufacturerById: async () => { throw new Error('db'); } })).execute({ manufacturerId: 1 } as any), 'db');
});

test('AssetModel delete: blocked when used by facility asset, id required, otherwise delegates', async () => {
  const used = new DeleteAssetModelUseCase(fake(), fake({ findHealthcareFacilityAssetByCondition: async () => ({ id: 1 }) }));
  await rejects(used.execute({ id: 3 } as any), 'still used in the healthcare facility asset');
  const none = fake({ findHealthcareFacilityAssetByCondition: async () => null });
  await rejects(new DeleteAssetModelUseCase(fake(), none).execute({ id: 0 } as any), 'ID is required');
  const repo = fake({ deleteAssetModel: async () => 'ok' });
  assert.equal(await new DeleteAssetModelUseCase(repo, none).execute({ id: 3, deletedBy: 'x' } as any), 'ok');
  assert.deepEqual(callsOf(repo, 'deleteAssetModel')[0].args, [3, 'x']);
  assert.deepEqual(callsOf(none, 'findHealthcareFacilityAssetByCondition')[1].args, [{ model_id: 3 }]);
});

test('AssetModel get/getAll delegate and rewrap errors', async () => {
  const repo = fake({ getAllAssetModels: async () => ({ data: [] }), getAssetModelById: async () => ({ id: 2 }) });
  assert.deepEqual(await new GetAllAssetModelByIdUseCase(repo).execute(5, 2, 's', 'SCALE', 9), { data: [] });
  assert.deepEqual(callsOf(repo, 'getAllAssetModels')[0].args, [5, 2, 's', 'SCALE', 9]);
  assert.deepEqual(await new GetAssetModelByIdUseCase(repo).execute(2), { id: 2 });
  const bad = fake({ getAllAssetModels: async () => { throw new Error('e1'); }, getAssetModelById: async () => { throw new Error('e2'); } });
  await rejects(new GetAllAssetModelByIdUseCase(bad).execute(1, 1), 'e1');
  await rejects(new GetAssetModelByIdUseCase(bad).execute(1), 'e2');
});

test('AssetModel update: guards and merge', async () => {
  await rejects(new UpdateAssetModelUseCase(fake(), mfr).execute({} as any), 'ID is required');
  assert.equal(await new UpdateAssetModelUseCase(fake(), noMfr()).execute({ id: 1, manufacturerId: 1 } as any), 'NOT_FOUND_MANUFACTURER');
  assert.equal(await new UpdateAssetModelUseCase(fake({ getAssetModelById: async () => null }), mfr).execute({ id: 1, manufacturerId: 1 } as any), null);
  const repo = fake({ getAssetModelById: async () => ({ id: 1, name: 'old', description: 'od', manufacturerId: 1, assetType: 'SCALE', createdBy: 'c', createdAt: new Date(0) }) });
  await new UpdateAssetModelUseCase(repo, mfr).execute({ id: 1, manufacturerId: 2, name: 'new', updatedBy: 'me' } as any);
  const saved: any = callsOf(repo, 'updateAssetModel')[0].args[0];
  assert.equal(saved.name, 'new');
  assert.equal(saved.description, 'od');
  assert.equal(saved.manufacturerId, 2);
  assert.equal(saved.updatedBy, 'me');
});

// ---------- asset manufacturer ----------
test('AssetManufacturer create: rejects duplicate name, returns id of created row', async () => {
  await rejects(new CreateAssetManufacturerUC(fake({ findAssetManufacturerByCondition: async () => ({ id: 1 }) })).execute({ name: 'X' } as any), 'already exists');
  const repo = fake({ findAssetManufacturerByCondition: async () => null, createAssetManufacturer: async () => ({ id: 42 }) });
  const res: any = await new CreateAssetManufacturerUC(repo).execute({ name: 'X', description: 'd', createdBy: 'u' } as any);
  assert.equal(res.id, 42);
  assert.equal(res.updatedBy, 'u');
});
const CreateAssetManufacturerUC = CreateAssetManufactureUseCase;

test('AssetManufacturer delete/get/getAll/update', async () => {
  await rejects(new DeleteAssetManufacturerUseCase(fake()).execute({} as any), 'ID is required');
  const repo = fake({ deleteAssetManufacturer: async () => 'ok', getAssetManufacturerById: async () => ({ id: 1, name: 'o' }), getAllAssetManufacturers: async () => ({ data: [1] }) });
  assert.equal(await new DeleteAssetManufacturerUseCase(repo).execute({ id: 4, deletedBy: 'x' } as any), 'ok');
  assert.deepEqual(callsOf(repo, 'deleteAssetManufacturer')[0].args, ['4', 'x']);
  assert.deepEqual(await new GetAssetManufacturerUseCase(repo).execute('1'), { id: 1, name: 'o' });
  assert.deepEqual(await new GetAllAssetManufacturerUseCase(repo).execute(1, 2, 's', 't', 'n'), { data: [1] });
  assert.deepEqual(callsOf(repo, 'getAllAssetManufacturers')[0].args, [1, 2, 's', 't', 'n']);
  await rejects(new UpdateAssetManufactureUseCase(repo).execute({} as any), 'ID is required');
  assert.equal(await new UpdateAssetManufactureUseCase(fake({ getAssetManufacturerById: async () => null })).execute({ id: 1 } as any), null);
  const upd: any = await new UpdateAssetManufactureUseCase(repo).execute({ id: 1, name: 'N', description: 'D', updatedBy: 'me' } as any);
  assert.equal(upd.name, 'N');
  assert.equal(upd.updatedBy, 'me');
  assert.equal(callsOf(repo, 'updateAssetManufacturer').length, 1);
  await rejects(new GetAssetManufacturerUseCase(fake({ getAssetManufacturerById: async () => { throw new Error('boom'); } })).execute('1'), 'boom');
});

test('AssetDongle delete requires assetId; getAll delegates', async () => {
  await rejects(new DeleteAssetDongleUseCase(fake()).execute({} as any), 'assetId is required');
  const repo = fake({ deleteAssetDongle: async () => 'done', getAllAssetDongle: async () => ({ data: [] }) });
  assert.equal(await new DeleteAssetDongleUseCase(repo).execute({ assetId: 3, deletedBy: 'x' } as any), 'done');
  assert.deepEqual(callsOf(repo, 'deleteAssetDongle')[0].args, [3, 'x']);
  assert.deepEqual(await new GetAllAssetDongleUseCase(repo).execute(10, 1, 'q'), { data: [] });
});

// ---------- waste source ----------
const wsData: any = { createdBy: 'u', healthcareFacilityId: 1, sourceType: 'INTERNAL', internalSourceName: 'ICU', isActive: true };

test('WasteSource create: INTERNAL_TREATMENT is deduplicated, others are saved directly', async () => {
  const dup = fake({ checkDuplication: async () => false });
  assert.equal(await new CreateWasteSourceUseCase(dup).execute({ ...wsData, sourceType: 'INTERNAL_TREATMENT' }), null);
  assert.equal(callsOf(dup, 'createWasteSource').length, 0);
  const ok = fake({ checkDuplication: async () => true });
  const r1: any = await new CreateWasteSourceUseCase(ok).execute({ ...wsData, sourceType: 'INTERNAL_TREATMENT', internalTreatmentName: 'Autoclave' });
  assert.equal(r1.internalTreatmentName, 'Autoclave');
  assert.equal(callsOf(ok, 'createWasteSource').length, 1);
  const plain = fake();
  const r2: any = await new CreateWasteSourceUseCase(plain).execute(wsData);
  assert.equal(r2.internalSourceName, 'ICU');
  assert.equal(callsOf(plain, 'checkDuplication').length, 0);
  assert.equal(callsOf(plain, 'createWasteSource')[0].args[0], r2);
});

test('WasteSource delete: each association blocks deletion, otherwise delegates', async () => {
  const mk = (bag: any, qr: any, cfg: any, repo: any = fake()) =>
    new DeleteWasteSourceUseCase(repo, fake({ getWasteBagByWasteSourceId: async () => bag }), fake({ getOneByWasteSourceId: async () => qr }), fake({ getOneByWasteSourceId: async () => cfg }));
  await rejects(mk(null, null, null).execute({} as any), 'ID is required');
  assert.match(String(await mk({}, null, null).execute({ id: 1 } as any)), /associated with waste bags\.$/);
  assert.match(String(await mk(null, {}, null).execute({ id: 1 } as any)), /waste bags QR code/);
  assert.match(String(await mk(null, null, {}).execute({ id: 1 } as any)), /QR code config/);
  const repo = fake({ deleteWasteSource: async () => true });
  assert.equal(await mk(null, null, null, repo).execute({ id: 7, deletedBy: 'x' } as any), true);
  assert.deepEqual(callsOf(repo, 'deleteWasteSource')[0].args, ['7', 'x']);
});

test('WasteSource get/getAll delegate', async () => {
  const repo = fake({ getWasteSourceById: async () => ({ id: 1 }), getAllWasteSources: async () => ({ data: [] }) });
  assert.deepEqual(await new GetWasteSourceUseCase(repo).execute('1'), { id: 1 });
  await new GetAllWasteSourceUseCase(repo).execute(10, 1, 'tok', 4, 's', 'INTERNAL');
  assert.deepEqual(callsOf(repo, 'getAllWasteSources')[0].args, [10, 1, 'tok', 4, 's', 'INTERNAL']);
  await rejects(new GetWasteSourceUseCase(fake({ getWasteSourceById: async () => { throw new Error('x'); } })).execute('1'), 'x');
});

test('WasteSource toggle active: id required, missing -> null, flag applied', async () => {
  await rejects(new UpdateIsActiveWasteSourceUseCase(fake()).execute(0, true), 'ID is required');
  assert.equal(await new UpdateIsActiveWasteSourceUseCase(fake({ getWasteSourceById: async () => null })).execute(1, true), null);
  const repo = fake({ getWasteSourceById: async () => ({ id: 1, isActive: true, healthcareFacilityId: 1, createdBy: 'c', createdAt: new Date(0), sourceType: 'INTERNAL' }) });
  const res: any = await new UpdateIsActiveWasteSourceUseCase(repo).execute(1, false);
  assert.equal(res.isActive, false);
  assert.equal(callsOf(repo, 'updateWasteSource')[0].args[0], res);
});

test('WasteSource update: merge rules; sourceType only editable for EXTERNAL/INTERNAL; repo null -> null', async () => {
  const existing = (type: string) => ({ id: 1, sourceType: type, healthcareFacilityId: 1, internalSourceName: 'old', externalHealthcareFacilityName: 'ext', isActive: true, createdBy: 'c', createdAt: new Date(0) });
  assert.equal(await new UpdateWasteSourceUseCase(fake({ getWasteSourceById: async () => null })).execute({ id: 1 } as any), null);
  const repo = fake({ getWasteSourceById: async () => existing('INTERNAL'), updateWasteSource: async () => 1 });
  const r: any = await new UpdateWasteSourceUseCase(repo).execute({ id: 1, sourceType: 'EXTERNAL', internalSourceName: 'new', isActive: false, updatedBy: 'me' } as any);
  assert.equal(r.sourceType, 'EXTERNAL');
  assert.equal(r.internalSourceName, 'new');
  assert.equal(r.externalHealthcareFacilityName, 'ext');
  assert.equal(r.isActive, false);
  const locked: any = await new UpdateWasteSourceUseCase(fake({ getWasteSourceById: async () => existing('INTERNAL_TREATMENT'), updateWasteSource: async () => 1 })).execute({ id: 1, sourceType: 'EXTERNAL' } as any);
  assert.equal(locked.sourceType, 'INTERNAL_TREATMENT');
  assert.equal(await new UpdateWasteSourceUseCase(fake({ getWasteSourceById: async () => existing('INTERNAL'), updateWasteSource: async () => null })).execute({ id: 1 } as any), null);
});
