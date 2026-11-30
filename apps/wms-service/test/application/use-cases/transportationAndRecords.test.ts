import { test } from 'node:test';
import assert from 'node:assert/strict';
import CreateWasteTransportationGroupUseCase from '../../../src/application/use-cases/waste-transportation-group/CreateWasteTransportationGroup';
import DeleteWasteTransportationGroupUseCase from '../../../src/application/use-cases/waste-transportation-group/DeleteWasteTransportationGroup';
import GetAllWasteTransportationGroupUseCase from '../../../src/application/use-cases/waste-transportation-group/GetAllWasteTransportationGroup';
import GetWasteTransportationGroupUseCase from '../../../src/application/use-cases/waste-transportation-group/GetWasteTransportationGroup';
import UpdateWasteTransportationGroupUseCase from '../../../src/application/use-cases/waste-transportation-group/UpdateWasteTransportationGroup';
import CreateWasteTransportationRequestUseCase from '../../../src/application/use-cases/waste-transportation-request/CreateWasteTransportationRequest';
import DeleteWasteTransportationRequestUseCase from '../../../src/application/use-cases/waste-transportation-request/DeleteWasteTransportaionRequest';
import GetAllWasteTransportationRequestUseCase from '../../../src/application/use-cases/waste-transportation-request/GetAllWasteTransportationRequest';
import GetWasteTransportationRequestUseCase from '../../../src/application/use-cases/waste-transportation-request/GetWasteTransportationRequest';
import UpdateWasteTransportationRequestUseCase from '../../../src/application/use-cases/waste-transportation-request/UpdateWasteTransportationRequest';
import DeleteWasteBagTreatmentRequestUseCase from '../../../src/application/use-cases/waste-bag-treatment-request/DeleteWasteBagTreatmentRequest';
import GetAllWasteBagTreatmentRequestUseCase from '../../../src/application/use-cases/waste-bag-treatment-request/GetAllWasteBagTreatmentRequest';
import GetWasteBagTreatmentRequestUseCase from '../../../src/application/use-cases/waste-bag-treatment-request/GetWasteBagTreatmentRequest';
import GetAllWasteTreatmentGroupUseCase from '../../../src/application/use-cases/waste-bag-treatment-group/GetAllUseCase';
import GetWasteTreatmentGroupUseCase from '../../../src/application/use-cases/waste-bag-treatment-group/GetById';
import GetPendingWasteTreatmentGroupsUseCase from '../../../src/application/use-cases/waste-bag-treatment-group/GetPendingWasteTreatmentGroups';
import CreateWasteBagRecordUseCase from '../../../src/application/use-cases/waste-bag-record/CreateWasteRecord';
import GetAllWasteBagRecordUseCase from '../../../src/application/use-cases/waste-bag-record/GetAllWasteBagRecord';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

test('TransportationGroup create passes ids, entity and entity built from DTO', async () => {
  const repo = fake();
  const dto: any = { createdBy: 'u', totalBagsCount: 2, totalWeightInKgs: 3.5, transporterVehicleId: 1, handoverLattitude: 1.5 };
  const res: any = await new CreateWasteTransportationGroupUseCase(repo).execute(['a', 'b'], dto, 9);
  assert.equal(res.totalBagsCount, 2);
  assert.equal(res.totalWeightInKgs, 3.5);
  const [ids, entity, entityId] = callsOf(repo, 'createWasteTransportationGroup')[0].args;
  assert.deepEqual(ids, ['a', 'b']);
  assert.equal(entity, res);
  assert.equal(entityId, 9);
  await rejects(new CreateWasteTransportationGroupUseCase(fake({ createWasteTransportationGroup: async () => { throw new Error('db'); } })).execute([], dto, 1), 'db');
});

test('TransportationGroup delete/get/getAll/update', async () => {
  await rejects(new DeleteWasteTransportationGroupUseCase(fake()).execute({} as any), 'ID is required');
  const repo = fake({ deleteWasteTransportationGroup: async () => true, getAllWasteTransportationGroups: async () => ({ data: [] }), getWasteTransportationGroupById: async () => ({ id: 1, totalBagsCount: 4, totalWeightInKgs: 8, transportationStatus: 'OLD' }) });
  assert.equal(await new DeleteWasteTransportationGroupUseCase(repo).execute({ id: 3, deletedBy: 'x' } as any), true);
  assert.deepEqual(callsOf(repo, 'deleteWasteTransportationGroup')[0].args, ['3', 'x']);
  await new GetAllWasteTransportationGroupUseCase(repo).execute(5, 1, 2, new Date(0), 'IN_TRANSIT');
  assert.deepEqual(callsOf(repo, 'getAllWasteTransportationGroups')[0].args.slice(0, 3), [5, 1, 2]);
  await new GetWasteTransportationGroupUseCase(repo).execute('tok', '1', 'QR');
  assert.deepEqual(callsOf(repo, 'getWasteTransportationGroupById')[0].args, ['tok', '1', 'QR']);
  const r: any = await new UpdateWasteTransportationGroupUseCase(repo).execute({ id: 1, transportationStatus: 'NEW', updatedBy: 'me' } as any);
  assert.equal(r.transportationStatus, 'NEW');
  assert.equal(r.totalBagsCount, 4);
  assert.equal(r.updatedBy, 'me');
  assert.equal(await new UpdateWasteTransportationGroupUseCase(fake({ getWasteTransportationGroupById: async () => null })).execute({ id: 1 } as any), null);
});

test('TransportationRequest create/update validate group existence', async () => {
  const dto: any = { createdBy: 'u', requestStatus: 'PENDING', transportationGroupId: 5 };
  assert.match(String(await new CreateWasteTransportationRequestUseCase(fake(), fake({ getWasteTransportationGroupById: async () => null })).execute(dto)), /group with ID 5 not found/);
  const repo = fake();
  const r: any = await new CreateWasteTransportationRequestUseCase(repo, fake({ getWasteTransportationGroupById: async () => ({}) })).execute(dto);
  assert.equal(r.requestStatus, 'PENDING');
  assert.equal(callsOf(repo, 'createWasteTransportationRequest')[0].args[0], r);

  const grp = fake({ getWasteTransportationGroupById: async () => ({}) });
  assert.equal(await new UpdateWasteTransportationRequestUseCase(fake({ getWasteTransportationRequestById: async () => null }), grp).execute({ id: 1 } as any), null);
  const stored = { id: 1, requestStatus: 'PENDING', transportationGroupId: 5, requestCreatorId: 2 };
  assert.match(String(await new UpdateWasteTransportationRequestUseCase(fake({ getWasteTransportationRequestById: async () => stored }), fake({ getWasteTransportationGroupById: async () => null })).execute({ id: 1, transportationGroupId: 7 } as any)), /group with ID 7 not found/);
  const urepo = fake({ getWasteTransportationRequestById: async () => stored });
  await new UpdateWasteTransportationRequestUseCase(urepo, grp).execute({ id: 1, requestStatus: 'APPROVED', transportationGroupId: 5, updatedBy: 'me' } as any);
  const saved: any = callsOf(urepo, 'updateWasteTransportationRequest')[0].args[0];
  assert.equal(saved.requestStatus, 'APPROVED');
  assert.equal(saved.requestCreatorId, 2);
  assert.equal(callsOf(urepo, 'getWasteTransportationRequestById').length, 2);
});

test('TransportationRequest delete/get/getAll', async () => {
  await rejects(new DeleteWasteTransportationRequestUseCase(fake()).execute({} as any), 'ID is required');
  const repo = fake({ deleteWasteTransportationRequest: async () => true, getWasteTransportationRequestById: async () => ({ id: 1 }), getAllWasteTransportationRequests: async () => ({ data: [] }) });
  assert.equal(await new DeleteWasteTransportationRequestUseCase(repo).execute({ id: 2, deletedBy: 'x' } as any), true);
  assert.deepEqual(await new GetWasteTransportationRequestUseCase(repo).execute('1'), { id: 1 });
  await new GetAllWasteTransportationRequestUseCase(repo).execute(10, 2, 'q');
  assert.deepEqual(callsOf(repo, 'getAllWasteTransportationRequests')[0].args, [10, 2, 'q']);
});

test('Treatment request & group readers delegate with all params', async () => {
  await rejects(new DeleteWasteBagTreatmentRequestUseCase(fake()).execute({} as any), 'ID is required');
  const repo = fake({ deleteWasteBagTreatmentRequest: async () => true, getAllWasteBagTreatmentRequests: async () => ({ data: [] }), getWasteBagTreatmentRequestById: async () => ({ id: 1 }),
    getAllWasteTreatMentGroup: async () => ({ data: [] }), getWasteBagTreatmentGroupByIdWithWasteBags: async () => ({ id: 3 }), getPendingWasteTreatmentGroups: async () => ({ data: [] }) });
  assert.equal(await new DeleteWasteBagTreatmentRequestUseCase(repo).execute({ id: 4, deletedBy: 'x' } as any), true);
  assert.deepEqual(callsOf(repo, 'deleteWasteBagTreatmentRequest')[0].args, ['4', 'x']);
  await new GetAllWasteBagTreatmentRequestUseCase(repo).execute(10, 1, 7, 'q');
  assert.deepEqual(callsOf(repo, 'getAllWasteBagTreatmentRequests')[0].args, [10, 1, 7, 'q']);
  assert.deepEqual(await new GetWasteBagTreatmentRequestUseCase(repo).execute('1'), { id: 1 });
  await new GetAllWasteTreatmentGroupUseCase(repo).execute(10, 1, 2, new Date(0), new Date(1), 'INCINERATED');
  assert.equal(callsOf(repo, 'getAllWasteTreatMentGroup')[0].args[5], 'INCINERATED');
  assert.deepEqual(await new GetWasteTreatmentGroupUseCase(repo).execute('t', 3, 'QR'), { id: 3 });
  await new GetPendingWasteTreatmentGroupsUseCase(repo).execute(10, 1, 4, 'k', '2026-01-01', '2026-01-31');
  assert.deepEqual(callsOf(repo, 'getPendingWasteTreatmentGroups')[0].args, [10, 1, 4, 'k', '2026-01-01', '2026-01-31']);
  const bad = fake({ getPendingWasteTreatmentGroups: async () => { throw new Error('x'); } });
  await rejects(new GetPendingWasteTreatmentGroupsUseCase(bad).execute(1, 1, 1), 'x');
});

test('WasteBagRecord create: classification must exist, schedules storage end from max hours', async () => {
  const dto: any = { createdBy: 'u', healthcareFacilityId: 1, scaleMethod: 'MANUAL', wasteClassificationId: 4, weightInKgs: 2, wasteSourceId: 3, wasteBagQrCodeId: 'QR1' };
  assert.equal(await new CreateWasteBagRecordUseCase(fake(), fake({ getWasteClassificationById: async () => null })).execute('t', dto), 'WASTE_CLASSIFICATION_NOT_FOUND');
  const repo = fake({ createWasteBagRecord: async (p: any) => p });
  const before = Date.now();
  const r: any = await new CreateWasteBagRecordUseCase(repo, fake({ getWasteClassificationById: async () => ({ tempStorageMaxHours: 24 }) })).execute('tok', dto);
  assert.equal(r.wasteStatus, 'IN_TEMPORARY_STORAGE');
  assert.equal(r.ownedBy, 'HEALTHCARE_FACILITY');
  assert.equal(r.isTreated, false);
  assert.equal(r.isDisposed, false);
  const diffH = (r.scheduledStorageEndDatetime.getTime() - before) / 3600000;
  assert.ok(diffH > 23.99 && diffH < 24.1);
  assert.equal(callsOf(repo, 'createWasteBagRecord')[0].args[1], 'tok');
  const str = await new CreateWasteBagRecordUseCase(fake({ createWasteBagRecord: async () => 'DUPLICATE_QR' }), fake({ getWasteClassificationById: async () => ({ tempStorageMaxHours: 1 }) })).execute('t', { ...dto, isTreated: true });
  assert.equal(str, 'DUPLICATE_QR');
});

test('WasteBagRecord getAll forwards 26 filters in order', async () => {
  const repo = fake({ getAllWasteBagRecord: async () => [{ date: 'd' }] });
  const args = Array.from({ length: 24 }, (_, i) => i);
  const res = await new GetAllWasteBagRecordUseCase(repo).execute(10, 1, ...(args as [any]));
  assert.deepEqual(res, [{ date: 'd' }]);
  assert.deepEqual(callsOf(repo, 'getAllWasteBagRecord')[0].args.slice(0, 5), [10, 1, 0, 1, 2]);
  assert.equal(callsOf(repo, 'getAllWasteBagRecord')[0].args.length, 26);
});
