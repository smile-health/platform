import { test } from 'node:test';
import assert from 'node:assert/strict';
import CreateWasteHierarchyUseCase from '../../../src/application/use-cases/waste-hierarchy/CreateWasteHierarchy';
import UpdateWasteHierarchyUseCase from '../../../src/application/use-cases/waste-hierarchy/UpdateWasteHierarchy';
import DeleteWasteHierarchyUseCase from '../../../src/application/use-cases/waste-hierarchy/DeleteWasteHierarchy';
import GetWasteHierarchyUseCase from '../../../src/application/use-cases/waste-hierarchy/GetWasteHierarchy';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

const dto: any = { createdBy: 'u1', name: 'Infectious', nameEn: 'Infectious', description: 'd', descriptionEn: 'de', level: 0, isResidue: false };

test('Create: fails when no region is configured', async () => {
  const uc = new CreateWasteHierarchyUseCase(fake(), fake({ getOneRegion: async () => null }));
  await rejects(uc.execute(dto), 'Region not found');
});

test('Create: rejects duplicate name', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => ({ id: 1 }) });
  const uc = new CreateWasteHierarchyUseCase(hRepo, fake({ getOneRegion: async () => ({ id: 3 }) }));
  await rejects(uc.execute(dto), 'already exists');
  assert.deepEqual(callsOf(hRepo, 'findWasteHierarchyByCondition')[0].args, [{ name: 'Infectious' }]);
});

test('Create: duplicate lookup is scoped by parent when parent provided', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => null });
  const uc = new CreateWasteHierarchyUseCase(hRepo, fake({ getOneRegion: async () => ({ id: 3 }) }));
  await uc.execute({ ...dto, level: 1, parentHierarchyId: 9 });
  const calls = callsOf(hRepo, 'findWasteHierarchyByCondition');
  assert.deepEqual(calls[1].args, [{ name: 'Infectious', parent_hierarchy_id: 9 }]);
});

test('Create: defaults regionId from the region and persists entity', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => null });
  const uc = new CreateWasteHierarchyUseCase(hRepo, fake({ getOneRegion: async () => ({ id: 3 }) }));
  const res = await uc.execute(dto);
  assert.equal(res.regionId, 3);
  assert.equal(res.name, 'Infectious');
  assert.equal(res.parentHierarchyId, null);
  assert.equal(callsOf(hRepo, 'createWasteHierarchy')[0].args[0], res);
});

test('Create: keeps explicit regionId', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => null });
  const uc = new CreateWasteHierarchyUseCase(hRepo, fake({ getOneRegion: async () => ({ id: 3 }) }));
  const res = await uc.execute({ ...dto, regionId: 8 });
  assert.equal(res.regionId, 8);
});

test('Update: requires id', async () => {
  const uc = new UpdateWasteHierarchyUseCase(fake(), fake());
  await rejects(uc.execute({} as any), 'ID parameter is required');
});

test('Update: level 1 with changed parent blocked when used in classification', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => ({ id: 5, level: 1, parentHierarchyId: 2 }) });
  const cRepo = fake({ findWasteClassificationByCondition: async () => ({ id: 1 }) });
  const uc = new UpdateWasteHierarchyUseCase(hRepo, cRepo);
  await rejects(uc.execute({ id: 5, name: 'x', parentHierarchyId: 4 } as any), 'only allowed to edit the waste name');
});

test('Update: level 2 with changed parent checks classification of old parent', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => ({ id: 5, level: 2, parentHierarchyId: 2 }) });
  const cRepo = fake({ findWasteClassificationByCondition: async () => ({ id: 1 }) });
  const uc = new UpdateWasteHierarchyUseCase(hRepo, cRepo);
  await rejects(uc.execute({ id: 5, name: 'x', parentHierarchyId: 4 } as any), 'only allowed to edit');
  assert.equal(callsOf(cRepo, 'findWasteClassificationByCondition').length, 1);
});

test('Update: duplicate name at same level rejected', async () => {
  let n = 0;
  const hRepo = fake({
    findWasteHierarchyByCondition: async () => (n++ === 0 ? { id: 5, level: 0 } : { name: 'dup' }),
  });
  const uc = new UpdateWasteHierarchyUseCase(hRepo, fake());
  await rejects(uc.execute({ id: 5, name: 'dup' } as any), 'Waste Hierarchy with Name dup already exists');
});

test('Update: returns null when record missing, or level 1/2 without parent', async () => {
  const mk = (stored: any) => {
    let n = 0;
    return new UpdateWasteHierarchyUseCase(
      fake({
        findWasteHierarchyByCondition: async () => (n++ === 0 ? { id: 5, level: 0 } : null),
        getWasteHierarchyById: async () => stored,
      }),
      fake(),
    );
  };
  assert.equal(await mk(null).execute({ id: 5, name: 'n' } as any), null);
  assert.equal(await mk({ id: 5, level: 1, name: 'o' }).execute({ id: 5, name: 'n' } as any), null);
});

test('Update: merges new values over stored values and persists', async () => {
  let n = 0;
  const stored: any = { id: 5, level: 0, name: 'old', nameEn: 'oldEn', description: 'od', descriptionEn: 'ode', isResidue: true, isActive: true, regionId: 1, createdBy: 'c', createdAt: new Date(0) };
  const hRepo = fake({
    findWasteHierarchyByCondition: async () => (n++ === 0 ? { id: 5, level: 0 } : null),
    getWasteHierarchyById: async () => stored,
  });
  const uc = new UpdateWasteHierarchyUseCase(hRepo, fake());
  await uc.execute({ id: 5, name: 'new', updatedBy: 'me', isActive: false } as any);
  const updated = callsOf(hRepo, 'updateWasteHierarchy')[0].args[0] as any;
  assert.equal(updated.name, 'new');
  assert.equal(updated.nameEn, 'oldEn');
  assert.equal(updated.isActive, false);
  assert.equal(updated.isResidue, true);
  assert.equal(updated.updatedBy, 'me');
});

test('Delete: refuses when children exist, when used in classification, and when id invalid', async () => {
  const svc = fake();
  const notif = fake();
  const withChild = new DeleteWasteHierarchyUseCase(fake({ findWasteHierarchyByCondition: async () => ({ id: 1 }) }), fake(), svc, notif);
  assert.equal(await withChild.execute({ id: 1 } as any), 'ALREADY_EXIST_IN_HIERARCHY');
  const used = new DeleteWasteHierarchyUseCase(fake({ findWasteHierarchyByCondition: async () => null }), fake({ findWasteClassificationByCondition: async () => ({}) }), svc, notif);
  assert.equal(await used.execute({ id: 1 } as any), 'ALREADY_EXIST_IN_CLASSIFICATION');
  const bad = new DeleteWasteHierarchyUseCase(fake(), fake(), svc, notif);
  assert.equal(await bad.execute({ id: 0 } as any), 'NOT_VALID');
  assert.equal(notif.calls.length, 0);
});

test('Delete: success logs and notifies super admin only', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => null, deleteWasteHierarchy: async () => true });
  const svc = fake();
  const notif = fake();
  const uc = new DeleteWasteHierarchyUseCase(hRepo, fake(), svc, notif);
  const res = await uc.execute({ id: 7, user: { id: 'u' }, entity: { id: 2 }, createdBy: 'x' } as any);
  assert.equal(res, true);
  assert.deepEqual(callsOf(hRepo, 'deleteWasteHierarchy')[0].args, ['7', 'u']);
  assert.equal(callsOf(svc, 'logInfo')[0].args[1], 'WASTE_HIERARCHY_DELETED');
  assert.deepEqual(callsOf(notif, 'sendMultiNotification')[0].args[5], { forSuperAdmin: true, forAdmin: false, forOperator: false });
});

test('Delete: passes through non-true repository results', async () => {
  const hRepo = fake({ findWasteHierarchyByCondition: async () => null, deleteWasteHierarchy: async () => 'NOT_FOUND' });
  const uc = new DeleteWasteHierarchyUseCase(hRepo, fake(), fake(), fake());
  assert.equal(await uc.execute({ id: 7 } as any), 'NOT_FOUND');
});

test('Get: requires id, delegates, and branches on "null" parent', async () => {
  const repo = fake({
    getWasteHierarchyById: async (id: string) => ({ id }),
    getWasteHierarchyByParentHierarchyIdNull: async () => ['root'],
    getWasteHierarchyByParentHierarchyId: async (p: string) => ['child-' + p],
    getAllWasteHierarchy: async () => ({ data: [] }),
  });
  const uc = new GetWasteHierarchyUseCase(repo);
  await rejects(uc.execute(''), 'ID parameter is required');
  assert.deepEqual(await uc.execute('3'), { id: '3' });
  assert.deepEqual(await uc.executeByParentHierarchyId('null'), ['root']);
  assert.deepEqual(await uc.executeByParentHierarchyId('4'), ['child-4']);
  assert.deepEqual(await uc.executeAll(10, 1, 'tok', 's', 1), { data: [] });
  assert.deepEqual(callsOf(repo, 'getAllWasteHierarchy')[0].args.slice(0, 5), [10, 1, 'tok', 's', 1]);
});

test('Get: executeAll wraps repository failures', async () => {
  const uc = new GetWasteHierarchyUseCase(fake({ getAllWasteHierarchy: async () => { throw new Error('db'); } }));
  await rejects(uc.executeAll(1, 1, 't'), 'Error fetching all waste hierarchy');
});
