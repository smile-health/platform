import { test } from 'node:test';
import assert from 'node:assert/strict';
import CancelWasteBagUseCase from '../../../src/application/use-cases/waste-bag-cancellation/CancelWasteBag';
import AcknowledgeWasteBagCancellationUseCase from '../../../src/application/use-cases/waste-bag-cancellation/AcknowledgeWasteBagCancellation';
import GetWasteBagCancellationDetailUseCase, { formatWasteBagCancellationDetail } from '../../../src/application/use-cases/waste-bag-cancellation/GetWasteBagCancellationDetail';
import GetWasteBagCancellationHistoryUseCase from '../../../src/application/use-cases/waste-bag-cancellation/GetWasteBagCancellationHistory';
import { fake, callsOf, silenceConsole } from '../../helpers/stubs';

silenceConsole();

const actor = (o: any = {}): any => ({
  userId: 1, userUuid: 'uuid-1', name: 'budi santoso', role: 'operator_hf', entityId: 10, entityName: 'RS A', isHealthcareFacility: true, isSuperAdmin: false,
  user: { id: 1, email: 'e', mobile_phone: 'p', fcm_token: 'f', entity_id: 10 }, entity: { id: 10, province_id: 3 }, ...o,
});
const cancelled: any = { id: 5, wasteBagId: 99, wasteBagQrCodeId: 'QR1', healthcareFacilityId: 10, cancellationReason: 'WRONG_WEIGHT', note: 'salah timbang' };
const data: any = { wasteBagQrCodeId: 'QR1', cancellationReason: 'WRONG_WEIGHT', note: undefined };

test('Cancel: only operators of a healthcare facility may cancel', async () => {
  const repo = fake();
  const uc = new CancelWasteBagUseCase(repo, fake(), fake());
  assert.equal(await uc.execute(data, actor({ role: 'admin' })), 'FORBIDDEN_ROLE');
  assert.equal(await uc.execute(data, actor({ isHealthcareFacility: false })), 'FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(repo.calls.length, 0);
});

test('Cancel: repository error string is returned and no side effects fire', async () => {
  const svc = fake();
  const notif = fake();
  const repo = fake({ cancelWasteBag: async () => 'WASTE_BAG_NOT_FOUND' });
  assert.equal(await new CancelWasteBagUseCase(repo, svc, notif).execute(data, actor()), 'WASTE_BAG_NOT_FOUND');
  assert.equal(svc.calls.length + notif.calls.length, 0);
  const arg: any = callsOf(repo, 'cancelWasteBag')[0].args[0];
  assert.deepEqual(arg, { wasteBagQrCodeId: 'QR1', healthcareFacilityId: 10, cancellationReason: 'WRONG_WEIGHT', note: null, cancelledBy: 'uuid-1', deletedBy: 1 });
});

test('Cancel: success removes scheduled events, logs against deleted QR for WRONG_WEIGHT, notifies', async () => {
  const svc = fake();
  const notif = fake();
  const repo = fake({ cancelWasteBag: async () => cancelled, deleteScheduledEventsByWasteBag: async () => undefined });
  const res = await new CancelWasteBagUseCase(repo, svc, notif).execute(data, actor());
  assert.equal(res, cancelled);
  assert.deepEqual(callsOf(repo, 'deleteScheduledEventsByWasteBag')[0].args, ['QR1', 1]);
  const log = callsOf(svc, 'logInfo')[0];
  assert.match(log.args[0] as string, /Kesalahan berat\. Catatan: salah timbang/);
  assert.equal(log.args[1], 'WASTE_BAG_CANCELLED');
  assert.equal((log.args[2] as any).wasteBagId, 'QR1_deleted_99');
  const n: any = callsOf(notif, 'processNotification')[0].args[0];
  assert.equal(n.action_url, '/api/v1/waste-bag-cancellation/5');
  assert.equal(n.for_operator, false);
  assert.equal(n.for_admin, true);
  assert.equal(JSON.parse(n.message).cancelled_by_name, 'Budi santoso');
});

test('Cancel: WRONG_CHARACTERISTIC logs the plain QR; side-effect failures never undo the cancellation', async () => {
  const svc = fake();
  const rec = { ...cancelled, cancellationReason: 'WRONG_CHARACTERISTIC', note: null };
  const repo = fake({ cancelWasteBag: async () => rec, deleteScheduledEventsByWasteBag: async () => { throw new Error('db'); } });
  const notif = fake({ processNotification: async () => { throw new Error('fcm'); } });
  const res = await new CancelWasteBagUseCase(repo, svc, notif).execute(data, actor());
  assert.equal(res, rec);
  const log = callsOf(svc, 'logInfo')[0];
  assert.equal(log.args[0], 'Waste bag cancelled: Kesalahan karakteristik');
  assert.equal((log.args[2] as any).wasteBagId, 'QR1');
});

const baseDetail: any = { id: 5, wasteBagQrCodeId: 'QR1', cancellationReason: 'WRONG_WEIGHT', weightInKgsSnapshot: 2, cancelledBy: 'u', cancelledByName: 'N', cancelledAt: 'T', healthcareFacilityId: 10, healthcareFacilityName: 'RS A' };

test('formatWasteBagCancellationDetail: ack states and language of the system ack name', () => {
  const none = formatWasteBagCancellationDetail(baseDetail);
  assert.equal(none.acknowledgedBy, null);
  assert.equal(none.status, 'UNACKNOWLEDGED');
  assert.equal(none.note, null);
  assert.equal(none.weightInKgs, 2);
  const auto = { ...baseDetail, isAutoAcknowledged: true, acknowledgedAt: 'A' };
  assert.deepEqual(formatWasteBagCancellationDetail(auto).acknowledgedBy, { uuid: null, name: 'Sistem' });
  assert.deepEqual(formatWasteBagCancellationDetail(auto, 'en').acknowledgedBy, { uuid: null, name: 'System' });
  const manual = formatWasteBagCancellationDetail({ ...baseDetail, acknowledgedBy: 'm', acknowledgedByName: 'Mgr', acknowledgedAt: 'A' });
  assert.deepEqual(manual.acknowledgedBy, { uuid: 'm', name: 'Mgr' });
  assert.equal(manual.status, 'ACKNOWLEDGED');
});

test('GetDetail: scoped to own facility unless super admin', async () => {
  const repo = fake({ getDetailById: async () => baseDetail });
  const uc = new GetWasteBagCancellationDetailUseCase(repo);
  assert.equal(await uc.execute(5, actor({ entityId: 11 })), 'CANCELLATION_NOT_FOUND');
  const own: any = await uc.execute(5, actor());
  assert.deepEqual(own.healthcareFacility, { id: 10, name: 'RS A' });
  const sa: any = await uc.execute(5, actor({ role: 'super_admin', entityId: 99 }), 'en');
  assert.equal(sa.id, 5);
  assert.deepEqual(callsOf(repo, 'getDetailById')[2].args, [5, 'en']);
  assert.equal(await new GetWasteBagCancellationDetailUseCase(fake({ getDetailById: async () => null })).execute(5, actor()), 'CANCELLATION_NOT_FOUND');
});

test('History: role gate, facility scoping, empty pagination when no entity', async () => {
  const repo = fake({ getHistory: async () => ({ data: [baseDetail], pagination: { total: 1 } }) });
  const uc = new GetWasteBagCancellationHistoryUseCase(repo);
  assert.equal(await uc.execute(actor(), {} as any, 10, 1), 'FORBIDDEN_ROLE');
  const res: any = await uc.execute(actor({ role: 'admin' }), { provinceId: 1, regencyId: 2, healthcareFacilityId: 99 } as any, 10, 1);
  const filter: any = callsOf(repo, 'getHistory')[0].args[0];
  assert.equal(filter.provinceId, undefined);
  assert.equal(filter.healthcareFacilityId, 10);
  assert.equal(res.data[0].healthcareFacility.name, 'RS A');
  const empty: any = await uc.execute(actor({ role: 'admin', entityId: 0 }), {} as any, 5000, -1);
  assert.deepEqual(empty, { data: [], pagination: { total: 0, pages: 0, currentPage: 1, perPage: 1000 } });
  await uc.execute(actor({ role: 'super_admin', entityId: 0 }), { provinceId: 4 } as any, 10, 1, 'en');
  assert.equal((callsOf(repo, 'getHistory')[1].args[0] as any).provinceId, 4);
});

test('Acknowledge: guards, first ack notifies, repeat ack is idempotent', async () => {
  const mk = (cancellation: any, detail: any = baseDetail) => {
    const repo = fake({ getById: async () => cancellation, getDetailById: async () => detail, acknowledge: async () => undefined });
    const notif = fake();
    return { repo, notif, uc: new AcknowledgeWasteBagCancellationUseCase(repo, notif) };
  };
  assert.equal(await mk(null).uc.execute(5, actor({ role: 'operator' })), 'FORBIDDEN_ROLE');
  assert.equal(await mk(null).uc.execute(5, actor({ role: 'admin' })), 'CANCELLATION_NOT_FOUND');
  assert.equal(await mk({ healthcareFacilityId: 11 }).uc.execute(5, actor({ role: 'admin' })), 'FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(await mk({ healthcareFacilityId: 10 }).uc.execute(5, actor({ role: 'admin', isHealthcareFacility: false })), 'FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(await mk({ healthcareFacilityId: 10, isAutoAcknowledged: true }).uc.execute(5, actor({ role: 'admin' })), 'ACKNOWLEDGE_EXPIRED');

  const first = mk({ healthcareFacilityId: 10, wasteBagQrCodeId: 'QR1' }, { ...baseDetail, healthcareFacilityProvinceId: '31' });
  const out: any = await first.uc.execute(5, actor({ role: 'manager' }), 'id');
  assert.equal(out.id, 5);
  assert.deepEqual(callsOf(first.repo, 'acknowledge')[0].args, [5, 'uuid-1']);
  const n: any = callsOf(first.notif, 'processNotification')[0].args[0];
  assert.equal(n.user.entity_id, 10);
  assert.equal(n.user.province_id, 31);
  assert.equal(n.user.regency_id, null);
  assert.equal(n.for_operator, true);

  const again = mk({ healthcareFacilityId: 10, acknowledgedAt: 'earlier' });
  await again.uc.execute(5, actor({ role: 'super_admin', entityId: 0 }));
  assert.equal(callsOf(again.repo, 'acknowledge').length, 0);
  assert.equal(again.notif.calls.length, 0);
});
