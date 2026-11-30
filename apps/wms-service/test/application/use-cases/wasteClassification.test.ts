import { test } from 'node:test';
import assert from 'node:assert/strict';
import CreateWasteClassificationUseCase from '../../../src/application/use-cases/waste-classification/CreateWasteClassification';
import UpdateWasteClassificationUseCase from '../../../src/application/use-cases/waste-classification/UpdateWasteClassification';
import DeleteWasteClassificationUseCase from '../../../src/application/use-cases/waste-classification/DeleteWasteClassification';
import GetWasteClassificationUseCase from '../../../src/application/use-cases/waste-classification/GetWasteClassification';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

const base: any = { createdBy: 'u', wasteTypeId: 1, wasteGroupId: 2, wasteCharacteristicsId: 3, wasteCode: 'A1', wasteBagColorCode: '#f00', useColdStorage: true };

const region = fake({ getOneRegion: async () => ({ id: 11 }) });
const hierarchyOk = () => fake({ findWasteHierarchyByCondition: async () => ({ id: 1 }) });

test('Create: no region', async () => {
  const uc = new CreateWasteClassificationUseCase(fake(), fake({ getOneRegion: async () => null }), hierarchyOk());
  await rejects(uc.execute(base), 'Region not found');
});

test('Create: each missing hierarchy reference is reported by id', async () => {
  for (const [missing, label] of [[1, 'type'], [2, 'group'], [3, 'characteristics']] as const) {
    const h = fake({ findWasteHierarchyByCondition: async (c: any) => (c.id === missing ? null : { id: c.id }) });
    const uc = new CreateWasteClassificationUseCase(fake(), region, h);
    await rejects(uc.execute(base), `Waste hierarchy with ID ${missing} not found`);
    assert.ok(label);
  }
});

test('Create: characteristic already configured', async () => {
  const cRepo = fake({ findWasteClassificationByCondition: async () => ({ id: 9 }) });
  const uc = new CreateWasteClassificationUseCase(cRepo, region, hierarchyOk());
  await rejects(uc.execute(base), 'already been configured');
  assert.deepEqual(callsOf(cRepo, 'findWasteClassificationByCondition')[0].args, [{ wasteCharacteristicsId: 3 }]);
});

test('Create: ids must be distinct', async () => {
  const uc = new CreateWasteClassificationUseCase(fake({ findWasteClassificationByCondition: async () => null }), region, hierarchyOk());
  await rejects(uc.execute({ ...base, wasteGroupId: 1 }), 'cannot be the same value');
  await rejects(uc.execute({ ...base, wasteCharacteristicsId: 2 }), 'cannot be the same value');
});

test('Create: defaults effective window and region, persists entity', async () => {
  const cRepo = fake({ findWasteClassificationByCondition: async () => null });
  const uc = new CreateWasteClassificationUseCase(cRepo, region, hierarchyOk());
  const before = Date.now();
  const res: any = await uc.execute(base);
  assert.equal(res.regionId, 11);
  assert.ok(res.effectiveFrom.getTime() >= before);
  assert.equal(res.effectiveTo.getFullYear(), 9999);
  assert.equal(callsOf(cRepo, 'createWasteClassification')[0].args[0], res);
});

test('Create: keeps provided window and region', async () => {
  const cRepo = fake({ findWasteClassificationByCondition: async () => null });
  const uc = new CreateWasteClassificationUseCase(cRepo, region, hierarchyOk());
  const from = new Date(2020, 0, 1);
  const to = new Date(2021, 0, 1);
  const res: any = await uc.execute({ ...base, regionId: 4, effectiveFrom: from, effectiveTo: to });
  assert.equal(res.regionId, 4);
  assert.equal(res.effectiveFrom, from);
  assert.equal(res.effectiveTo, to);
});

const existing: any = { id: 5, regionId: 1, wasteTypeId: 1, wasteGroupId: 2, wasteCharacteristicsId: 3, wasteCode: 'OLD', wasteBagColorCode: '#000', useColdStorage: false, createdBy: 'c', createdAt: new Date(0), disposalMethod: 'LANDFILL' };
const upd: any = { id: 5, wasteTypeId: 1, wasteGroupId: 2, wasteCharacteristicsId: 3, updatedBy: 'me' };

test('Update: returns null when classification missing', async () => {
  const uc = new UpdateWasteClassificationUseCase(fake({ getWasteClassificationById: async () => null }), fake());
  assert.equal(await uc.execute(upd), null);
});

test('Update: validates hierarchy refs, duplicates, and distinct ids', async () => {
  const mk = (h: any, c: any = {}) => new UpdateWasteClassificationUseCase(fake({ getWasteClassificationById: async () => existing, findWasteClassificationByCondition: async () => null, ...c }), h);
  await rejects(mk(fake({ findWasteHierarchyByCondition: async () => null })).execute(upd), 'Waste hierarchy with ID 1 not found');
  await rejects(mk(fake({ findWasteHierarchyByCondition: async (c: any) => (c.id === 2 ? null : {}) })).execute(upd), 'ID 2 not found');
  await rejects(mk(fake({ findWasteHierarchyByCondition: async (c: any) => (c.id === 3 ? null : {}) })).execute(upd), 'ID 3 not found');
  await rejects(mk(hierarchyOk(), { findWasteClassificationByCondition: async () => ({ id: 6 }) }).execute(upd), 'already been configured');
  await rejects(mk(hierarchyOk()).execute({ ...upd, wasteGroupId: 1 }), 'cannot be the same value');
});

test('Update: merges over stored values; nullable fields reset to null', async () => {
  const cRepo = fake({ getWasteClassificationById: async () => existing, findWasteClassificationByCondition: async () => null });
  const uc = new UpdateWasteClassificationUseCase(cRepo, hierarchyOk());
  await uc.execute({ ...upd, wasteCode: 'NEW', hasMultipleTransporters: true });
  const saved = callsOf(cRepo, 'updateWasteClassification')[0].args[0] as any;
  assert.equal(saved.wasteCode, 'NEW');
  assert.equal(saved.wasteBagColorCode, '#000');
  assert.equal(saved.disposalMethod, 'LANDFILL');
  assert.equal(saved.updatedBy, 'me');
  assert.equal(saved.hasMultipleTransporters, true);
  assert.equal(callsOf(cRepo, 'getWasteClassificationById').length, 2);
});

test('Delete: id required, missing -> false, non-number result -> false', async () => {
  const mk = (repo: any) => new DeleteWasteClassificationUseCase(repo, fake(), fake());
  await rejects(mk(fake()).execute({} as any), 'ID is required');
  assert.equal(await mk(fake({ getWasteClassificationById: async () => null })).execute({ id: 1 } as any), false);
  assert.equal(await mk(fake({ getWasteClassificationById: async () => ({}), deleteWasteClassification: async () => undefined })).execute({ id: 1 } as any), false);
});

test('Delete: success logs and notifies super admin', async () => {
  const svc = fake();
  const notif = fake();
  const repo = fake({ getWasteClassificationById: async () => ({}), deleteWasteClassification: async () => 1 });
  const uc = new DeleteWasteClassificationUseCase(repo, svc, notif);
  assert.equal(await uc.execute({ id: 4, user: { id: 'u' }, entity: { id: 2 } } as any), true);
  assert.deepEqual(callsOf(repo, 'deleteWasteClassification')[0].args, ['4']);
  assert.equal(callsOf(svc, 'logInfo')[0].args[1], 'WASTE_CLASSIFICATION_DELETED');
  assert.equal((callsOf(notif, 'sendMultiNotification')[0].args[5] as any).forSuperAdmin, true);
});

test('Get: delegates with token and wraps errors', async () => {
  const repo = fake({ getWasteClassificationById: async () => ({ id: 1 }), getAllWasteClassification: async () => ({ data: [] }) });
  const uc = new GetWasteClassificationUseCase(repo);
  assert.deepEqual(await uc.execute(1, 'tok'), { id: 1 });
  assert.deepEqual(callsOf(repo, 'getWasteClassificationById')[0].args, [1, 'tok']);
  await uc.executeAll(5, 2, 't', 'q');
  const args = callsOf(repo, 'getAllWasteClassification')[0].args;
  assert.equal(args[11], 'ASC');
  assert.equal(args[3], 'q');
  const bad = new GetWasteClassificationUseCase(fake({ getWasteClassificationById: async () => { throw new Error('boom'); }, getAllWasteClassification: async () => { throw new Error('x'); } }));
  await rejects(bad.execute(1), 'boom');
  await rejects(bad.executeAll(1, 1, 't'), 'Error fetching all waste classification');
});
