import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

import '../../helpers/scheduledEventsLockEnv';
import FetchScheduledEventsUseCase from '../../../src/application/use-cases/schedule-event/FetchScheduledEventsUseCase';
import FetchScheduledEvents12HUseCase from '../../../src/application/use-cases/schedule-event/FetchScheduledEvents12HUseCase';
import ScheduleEventForManualScaleUseCase from '../../../src/application/use-cases/schedule-event/ScheduleEventForManualScaleUseCase';
import ScheduleEventForPartnershipUseCase from '../../../src/application/use-cases/schedule-event/ScheduleEventForPartnershipUseCase';
import ScheduleEventForWasteStatusUpdateUseCase from '../../../src/application/use-cases/schedule-event/ScheduleEventForWasteStatusUpdateUseCase';
import CountWasteBagCancellationUseCase from '../../../src/application/use-cases/waste-bag-cancellation/CountWasteBagCancellation';
import ListWasteBagCancellationUseCase from '../../../src/application/use-cases/waste-bag-cancellation/ListWasteBagCancellation';
import GetUserRoleUseCase from '../../../src/application/use-cases/user-role/GetUserRole';
import GetAllWasteBagAuditTrailUseCase from '../../../src/application/use-cases/waste-bag-audit-trail/GetAllWasteBagAuditTrail';
import CreateOrUpdateUserFcmTokenUseCase from '../../../src/application/use-cases/user-fcm-token/CreateOrUpdate';
import DeletePartnerVehicleUseCase from '../../../src/application/use-cases/partner-vehicle/DeletePartnerVehicle';
import DeleteQrCodeConfigUseCase from '../../../src/application/use-cases/qr-code-config/DeleteQrCodeConfig';
import DeleteWasteBagQrCodeUseCase from '../../../src/application/use-cases/waste-bag-qr-code/DeleteWasteBagQrCode';
import ListFollowUpTreatmentUseCase from '../../../src/application/use-cases/ListFollowUpTreatment';

silenceConsole();

const events = [{ id: 1 }, { id: 2 }];

for (const [name, Cls, fetchMethod] of [
  ['FetchScheduledEvents', FetchScheduledEventsUseCase, 'getEventsForProcessing'],
  ['FetchScheduledEvents12H', FetchScheduledEvents12HUseCase, 'getEventsForDailyProcessing'],
] as const) {
  test(`${name}: with the lock, publishes events, marks them processing and releases lock`, async () => {
    const repo = fake({ [fetchMethod]: async () => events, updateEventsForProcessing: async () => undefined });
    const lock = fake({ acquireLock: async () => true, releaseLock: async () => undefined });
    const proc = fake({ publishScheduledEvent: (e: any) => { if (e.id === 1) throw new Error('publish fail'); } });
    const res = await new Cls(repo, lock, proc).execute();
    assert.equal(res, events);
    assert.deepEqual(callsOf(lock, 'acquireLock')[0].args, ['lock:events', 30]);
    assert.equal(callsOf(proc, 'publishScheduledEvent').length, 2); // one failure does not stop the loop
    assert.deepEqual(callsOf(repo, 'updateEventsForProcessing')[0].args, [[1, 2]]);
    assert.deepEqual(callsOf(lock, 'releaseLock')[0].args, ['lock:events']);
  });

  test(`${name}: retries lock acquisition and fails once retries are exhausted`, async () => {
    let attempts = 0;
    const repo = fake({ [fetchMethod]: async () => [], updateEventsForProcessing: async () => undefined });
    const lock = fake({ acquireLock: async () => ++attempts >= 2, releaseLock: async () => undefined });
    assert.deepEqual(await new Cls(repo, lock, fake()).execute(), []);
    assert.equal(attempts, 2);
    const never = fake({ acquireLock: async () => false });
    await rejects(new Cls(fake(), never, fake()).execute(), /Failed to fetch scheduled events/);
    assert.equal(callsOf(never, 'acquireLock').length, 3); // initial + 2 retries
  });
}

test('ScheduleEventForManualScale / Partnership only schedule their own event', async () => {
  const endTime = new Date('2026-01-01T00:00:00Z');
  const repo = fake({ addEvent: async (e: any) => e });
  const ms: any = await new ScheduleEventForManualScaleUseCase(repo).execute({ event: 'START_MANUAL_SCALE_REQUEST', metadata: { endTime, createdBy: 'u', id: 1 } });
  assert.equal(ms.eventType, 'START_MANUAL_SCALE_REQUEST');
  assert.equal(ms.scheduledAt, endTime);
  assert.equal(ms.createdBy, 'u');
  assert.equal(JSON.parse(ms.metadata).id, 1);
  assert.equal(await new ScheduleEventForManualScaleUseCase(repo).execute({ event: 'OTHER', metadata: {} }), undefined);
  const pr: any = await new ScheduleEventForPartnershipUseCase(repo).execute({ event: 'PARTNERSHIP_CONTRACT_EXPIRED', metadata: { endTime, createdBy: 'u' } });
  assert.equal(pr.eventType, 'PARTNERSHIP_CONTRACT_EXPIRED');
  assert.equal(await new ScheduleEventForPartnershipUseCase(repo).execute({ event: 'START_MANUAL_SCALE_REQUEST', metadata: {} }), undefined);
  assert.equal(callsOf(repo, 'addEvent').length, 2);
});

test('ScheduleEventForWasteStatusUpdate: single event prefers treatmentEndTime, non-schedulable ignored', async () => {
  const repo = fake({ addEvent: async (e: any) => e });
  const uc = new ScheduleEventForWasteStatusUpdateUseCase(repo);
  const end = new Date('2026-02-01T00:00:00Z');
  const treat = new Date('2026-03-01T00:00:00Z');
  const a: any = await uc.execute({ event: 'WASTE_BAG_INCINERATION_STARTED', metadata: { treatmentEndTime: treat, endTime: end, createdBy: 'u', wasteBagId: 'W1' } });
  assert.equal(a.scheduledAt, treat);
  const b: any = await uc.execute({ event: 'WASTE_BAG_COLD_STORED_STARTED', metadata: { endTime: end, createdBy: 'u' } });
  assert.equal(b.scheduledAt, end);
  assert.equal(await uc.execute({ event: 'SOMETHING_ELSE', metadata: { endTime: end } }), undefined);
  assert.equal(callsOf(repo, 'addEvent').length, 2);
});

test('ScheduleEventForWasteStatusUpdate: batch path writes one row per bag and drops wasteBagIds from metadata', async () => {
  const repo = fake({ addEvents: async () => undefined });
  const uc = new ScheduleEventForWasteStatusUpdateUseCase(repo);
  const end = new Date('2026-02-01T00:00:00Z');
  await uc.execute({ event: 'WASTE_BAG_STERILISED_STARTED', metadata: { wasteBagIds: ['A', 'B'], endTime: end, createdBy: 'u', note: 'n' } });
  const rows: any[] = callsOf(repo, 'addEvents')[0].args[0] as any[];
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map((r) => JSON.parse(r.metadata).wasteBagId), ['A', 'B']);
  assert.ok(!('wasteBagIds' in JSON.parse(rows[0].metadata)));
  assert.equal(JSON.parse(rows[0].metadata).note, 'n');
  await uc.execute({ event: 'NOT_SCHEDULABLE', metadata: { wasteBagIds: ['A'] } });
  await uc.execute({ event: 'WASTE_BAG_STERILISED_STARTED', metadata: { wasteBagIds: [] } });
  assert.equal(callsOf(repo, 'addEvents').length, 1);
});

test('Cancellation count/list: non facility actors get empty results without touching the repo', async () => {
  const repo = fake({ countPendingReInput: async () => 4, getAllPendingReInput: async () => ({ data: [1], pagination: {} }) });
  const hf: any = { isHealthcareFacility: true, entityId: 8 };
  const other: any = { isHealthcareFacility: false, entityId: 8 };
  assert.deepEqual(await new CountWasteBagCancellationUseCase(repo).execute(other), { total: 0 });
  assert.deepEqual(await new CountWasteBagCancellationUseCase(repo).execute(hf, { search: 'x' } as any), { total: 4 });
  assert.deepEqual(callsOf(repo, 'countPendingReInput')[0].args, [8, { search: 'x' }]);
  assert.deepEqual(await new ListWasteBagCancellationUseCase(repo).execute(other, {} as any, 0, 0), { data: [], pagination: { total: 0, pages: 0, currentPage: 1, perPage: 10 } });
  await new ListWasteBagCancellationUseCase(repo).execute(hf, { a: 1 } as any, 5, 2, 'en');
  assert.deepEqual(callsOf(repo, 'getAllPendingReInput')[0].args, [8, { a: 1 }, 5, 2, 'en']);
});

test('user role / audit trail readers forward filters and mask failures', async () => {
  const roleRepo = fake({ getUserRole: async () => ({ data: [] }) });
  await new GetUserRoleUseCase(roleRepo).executeAll(10, 1, 's', 'en');
  assert.deepEqual(callsOf(roleRepo, 'getUserRole')[0].args, [10, 1, 's', 'en']);
  await rejects(new GetUserRoleUseCase(fake({ getUserRole: async () => { throw new Error('x'); } })).executeAll(1, 1), 'Error fetching all user role');
  const aRepo = fake({ getAllWasteBagAuditTrails: async () => ({ data: [] }) });
  await new GetAllWasteBagAuditTrailUseCase(aRepo).executeAll(10, 2, 's', 'W', 'H', 'T', 'P');
  assert.deepEqual(callsOf(aRepo, 'getAllWasteBagAuditTrails')[0].args, [10, 2, 's', 'W', 'H', 'T', 'P']);
  await rejects(new GetAllWasteBagAuditTrailUseCase(fake({ getAllWasteBagAuditTrails: async () => { throw new Error('x'); } })).executeAll(1, 1), 'Error fetching all user role');
});

test('FCM token upsert builds entity from DTO', async () => {
  const repo = fake({ createOrUpdateToken: async (p: any) => p });
  const res: any = await new CreateOrUpdateUserFcmTokenUseCase(repo).execute({ id: 1, userId: 2, entityId: 3, userUuid: 'u', token: 'tok' });
  assert.equal(res.token, 'tok');
  assert.equal(res.userUuid, 'u');
  await rejects(new CreateOrUpdateUserFcmTokenUseCase(fake({ createOrUpdateToken: async () => { throw new Error('dup'); } })).execute({}), 'dup');
});

test('delete use cases require an id and pass id as string with deletedBy', async () => {
  const cases: Array<[any, string, string]> = [
    [DeletePartnerVehicleUseCase, 'deletePartnerVehicle', 'ID is required to delete an partner vehicle'],
    [DeleteQrCodeConfigUseCase, 'deleteQrCodeConfig', 'ID is required'],
    [DeleteWasteBagQrCodeUseCase, 'deleteWasteBagQrCode', 'ID is required'],
  ];
  for (const [Cls, method, msg] of cases) {
    await rejects(new Cls(fake()).execute({}), msg);
    const repo = fake({ [method]: async () => true });
    assert.equal(await new Cls(repo).execute({ id: 12, deletedBy: 'x' }), true);
    assert.deepEqual(callsOf(repo, method)[0].args, ['12', 'x']);
  }
});

test('ListFollowUpTreatment sends QR ids and entity id', async () => {
  const repo = fake({ getListTreatment: async () => [{ label: 'a', value: 'b' }] });
  assert.deepEqual(await new ListFollowUpTreatmentUseCase(repo).execute({ wasteBagQrCodeIds: ['Q'], entity: { id: 5 } }), [{ label: 'a', value: 'b' }]);
  assert.deepEqual(callsOf(repo, 'getListTreatment')[0].args, [['Q'], 5]);
  await rejects(new ListFollowUpTreatmentUseCase(fake()).execute({}), '');
});
