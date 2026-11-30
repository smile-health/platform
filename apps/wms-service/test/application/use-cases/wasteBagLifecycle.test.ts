import { test } from 'node:test';
import assert from 'node:assert/strict';
import AutoClaveWasteBag from '../../../src/application/use-cases/AutoClaveWasteBag';
import ColdStoreWasteUseCase from '../../../src/application/use-cases/ColdStoreWaste';
import IncinerateWasteBag from '../../../src/application/use-cases/IncinerateWasteBag';
import InternalLandfillUseCase from '../../../src/application/use-cases/InternalLandfill';
import TemporaryStoreWasteUseCase from '../../../src/application/use-cases/TemporaryStoreWaste';
import TransportRequestedWasteBagUseCase from '../../../src/application/use-cases/TransportRequestedWasteBag';
import TransportExternalRequestedWasteBagUseCase from '../../../src/application/use-cases/TransportExternalRequestedWasteBag';
import HandoverTransportWasteBagUseCase from '../../../src/application/use-cases/HandOverTransport';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

const ids = ['QR1', 'QR2'];
const t0 = new Date('2026-01-01T00:00:00Z');
const t1 = new Date('2026-01-01T01:00:00Z');
const base: any = { wasteBagQrCodeIds: ids, createdBy: 'op', updatedBy: 'op', treatmentStartTime: t0, treatmentEndTime: t1, user: { id: 'u' }, entity: { id: 4 } };
const ALL = { forSuperAdmin: true, forAdmin: true, forOperator: true };

type Case = { name: string; Cls: any; repoMethod: string; okEvent: string; failEvent: string; run?: (uc: any) => Promise<any> };

const cases: Case[] = [
  { name: 'AutoClave', Cls: AutoClaveWasteBag, repoMethod: 'autoclaveWasteBag', okEvent: 'WASTE_BAG_STERILISED_STARTED', failEvent: 'WASTE_BAG_STERILISED_STARTED_FAILED' },
  { name: 'Incinerate', Cls: IncinerateWasteBag, repoMethod: 'incinerateWasteBag', okEvent: 'WASTE_BAG_INCINERATION_STARTED', failEvent: 'WASTE_BAG_INCINERATION_FAILED' },
  { name: 'InternalLandfill', Cls: InternalLandfillUseCase, repoMethod: 'internalLandfillTreatment', okEvent: 'WASTE_BAG_INTERNAL_LANDFILL_STARTED', failEvent: 'WASTE_BAG_INTERNAL_LANDFILL_FAILED' },
  { name: 'ColdStore', Cls: ColdStoreWasteUseCase, repoMethod: 'coldStoreWasteBag', okEvent: 'WASTE_BAG_COLD_STORED_STARTED', failEvent: 'WASTE_BAG_COLD_STORAGE_FAILED' },
  { name: 'TemporaryStore', Cls: TemporaryStoreWasteUseCase, repoMethod: 'temporaryStoreWasteBag', okEvent: 'WASTE_BAG_TEMPORARY_STORED', failEvent: 'WASTE_BAG_TEMPORARY_STORAGE_FAILED' },
];

for (const c of cases) {
  test(`${c.name}: success logs one info per bag and notifies all roles`, async () => {
    const repo = fake({ [c.repoMethod]: async () => 55 });
    const svc = fake();
    const notif = fake();
    const res = await new c.Cls(repo, svc, notif).execute(base);
    assert.equal(res, 55);
    assert.equal(callsOf(repo, c.repoMethod).length, 1);
    const infos = callsOf(svc, 'logInfo');
    assert.equal(infos.length, 2);
    assert.deepEqual(infos.map((i) => i.args[1]), [c.okEvent, c.okEvent]);
    assert.deepEqual(infos.map((i) => (i.args[2] as any).wasteBagId), ids);
    assert.equal(callsOf(svc, 'logError').length, 0);
    const n = callsOf(notif, 'sendMultiNotification');
    assert.equal(n.length, 1);
    assert.deepEqual(n[0].args[0], base.user);
    assert.deepEqual(n[0].args[5], ALL);
    assert.ok(typeof n[0].args[2] === 'string' || n[0].args[2] !== undefined);
  });

  test(`${c.name}: repository failure (null) logs errors and does not notify`, async () => {
    const repo = fake({ [c.repoMethod]: async () => null });
    const svc = fake();
    const notif = fake();
    const res = await new c.Cls(repo, svc, notif).execute(base);
    assert.equal(res, null);
    const errs = callsOf(svc, 'logError');
    assert.equal(errs.length, 2);
    assert.equal(errs[0].args[1], c.failEvent);
    assert.equal((errs[0].args[2] as any).isFailed, true);
    assert.equal(callsOf(notif, 'sendMultiNotification').length, 0);
  });

  test(`${c.name}: repository error string is returned as-is and treated as failure`, async () => {
    const repo = fake({ [c.repoMethod]: async () => 'ALREADY_PROCESSED' });
    const svc = fake();
    const notif = fake();
    const res = await new c.Cls(repo, svc, notif).execute(base);
    assert.equal(res, 'ALREADY_PROCESSED');
    assert.equal(callsOf(notif, 'sendMultiNotification').length, 0);
    assert.equal(callsOf(svc, 'logError').length, 2);
  });
}

test('ColdStore: wraps repository exception in a generic error and honours endTime', async () => {
  await rejects(new ColdStoreWasteUseCase(fake({ coldStoreWasteBag: async () => { throw new Error('db'); } }), fake(), fake()).execute(base), 'Error creating waste bag');
  const svc = fake();
  await new ColdStoreWasteUseCase(fake({ coldStoreWasteBag: async () => 1 }), svc, fake()).execute({ ...base, endTime: '2026-02-02T00:00:00Z' });
  assert.equal((callsOf(svc, 'logInfo')[0].args[2] as any).endTime, '2026-02-02T00:00:00.000Z');
});

test('TemporaryStore: wraps exceptions and passes updatedBy to repository', async () => {
  const repo = fake({ temporaryStoreWasteBag: async () => 3 });
  await new TemporaryStoreWasteUseCase(repo, fake(), fake()).execute(base);
  assert.deepEqual(callsOf(repo, 'temporaryStoreWasteBag')[0].args, [ids, 'op']);
  await rejects(new TemporaryStoreWasteUseCase(fake({ temporaryStoreWasteBag: async () => { throw new Error('x'); } }), fake(), fake()).execute(base), 'Error creating waste bag');
});

test('TransportRequested: only numeric group id counts as success', async () => {
  const data = { ...base, consumerId: 1, providerType: 'TRANSPORTER', transporterVehicleId: 9, startTime: t0, endTime: t1 };
  const repo = fake({ createTransportRequestedWasteBag: async () => 12 });
  const svc = fake();
  const notif = fake();
  assert.equal(await new TransportRequestedWasteBagUseCase(repo, svc, notif).execute(data), 12);
  assert.deepEqual(callsOf(repo, 'createTransportRequestedWasteBag')[0].args, [ids, 1, 'TRANSPORTER', 'op', 9]);
  assert.equal(callsOf(svc, 'logInfo')[0].args[1], 'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER');
  assert.equal(callsOf(notif, 'sendMultiNotification').length, 1);

  const svc2 = fake();
  const notif2 = fake();
  const err = { code: 'X', params: {} };
  assert.equal(await new TransportRequestedWasteBagUseCase(fake({ createTransportRequestedWasteBag: async () => err }), svc2, notif2).execute(data), err);
  assert.equal(callsOf(svc2, 'logError')[0].args[1], 'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER_FAILED');
  assert.equal(callsOf(notif2, 'sendMultiNotification').length, 0);
  await rejects(new TransportRequestedWasteBagUseCase(fake({ createTransportRequestedWasteBag: async () => { throw new Error('x'); } }), fake(), fake()).execute(data), 'Error transporting requested waste bags');
});

test('TransportExternalRequested: number notifies, null logs failure, string passes through silently', async () => {
  const data = { ...base, consumerId: 1, providerType: 'T', treatmentProviderId: 2, treatmentOperatorId: 3, isReadOnly: false, transporterId: 4, thirdPartyId: 5, startTime: t0, endTime: t1 };
  const repo = fake({ createTransportExternalRequestedWasteBag: async () => 8 });
  const svc = fake();
  const notif = fake();
  assert.equal(await new TransportExternalRequestedWasteBagUseCase(repo, svc, notif).execute('tok', data), 8);
  assert.equal(callsOf(repo, 'createTransportExternalRequestedWasteBag')[0].args[4], 'tok');
  assert.equal(callsOf(svc, 'logInfo')[0].args[1], 'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER_EXTERNAL');

  const svcN = fake();
  assert.equal(await new TransportExternalRequestedWasteBagUseCase(fake({ createTransportExternalRequestedWasteBag: async () => null }), svcN, fake()).execute('t', data), null);
  assert.equal(callsOf(svcN, 'logError')[0].args[1], 'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER_EXTERNAL_FAILED');

  const svcS = fake();
  const notifS = fake();
  assert.equal(await new TransportExternalRequestedWasteBagUseCase(fake({ createTransportExternalRequestedWasteBag: async () => 'ERR' }), svcS, notifS).execute('t', data), 'ERR');
  assert.equal(svcS.calls.length + notifS.calls.length, 0);
  await rejects(new TransportExternalRequestedWasteBagUseCase(fake({ createTransportExternalRequestedWasteBag: async () => { throw new Error('x'); } }), fake(), fake()).execute('t', data), 'Error transporting');
});

test('HandOverTransport: uploads manifest, stores path, logs per bag and notifies', async () => {
  const data: any = { ...base, wasteTransportationGroupId: 6, handoverLattitude: 1, handoverLongitude: 2, vehicleNumber: 'B 1', handoverTimestamp: t1, manifestDocNumber: 'DOC', healthcareFacilityId: 77, startTime: t0, file: { originalname: 'a.png', mimetype: 'image/png', buffer: Buffer.from('x') } };
  const repo = fake({ createHandoverTransportWasteBag: async () => ids, updateFilePath: async () => undefined });
  const files = fake({ uploadImage: async () => ({ doc_number: 'DN', document_path: '/p' }) });
  const svc = fake();
  const notif = fake();
  assert.deepEqual(await new HandoverTransportWasteBagUseCase(repo, svc, files, notif).execute(data), ids);
  assert.deepEqual(callsOf(files, 'uploadImage')[0].args.slice(1), ['DOC', '77', 'handover']);
  assert.deepEqual(callsOf(repo, 'updateFilePath')[0].args, [6, 'DN', '/p']);
  assert.equal(callsOf(svc, 'logInfo').length, 2);
  assert.equal(callsOf(notif, 'sendMultiNotification').length, 1);
});

test('HandOverTransport: string result is returned without logging; empty list logs nothing; errors wrapped', async () => {
  const data: any = { ...base, wasteTransportationGroupId: 6, manifestDocNumber: 'DOC', healthcareFacilityId: 77, file: { originalname: 'a', mimetype: 'm', buffer: Buffer.alloc(1) } };
  const files = fake({ uploadImage: async () => ({ doc_number: 'DN', document_path: '/p' }) });
  const svc = fake();
  assert.equal(await new HandoverTransportWasteBagUseCase(fake({ createHandoverTransportWasteBag: async () => 'ERR' }), svc, files, fake()).execute(data), 'ERR');
  assert.equal(svc.calls.length, 0);
  const notif = fake();
  assert.deepEqual(await new HandoverTransportWasteBagUseCase(fake({ createHandoverTransportWasteBag: async () => [] }), svc, files, notif).execute(data), []);
  assert.equal(notif.calls.length, 0);
  await rejects(new HandoverTransportWasteBagUseCase(fake({ createHandoverTransportWasteBag: async () => { throw new Error('x'); } }), svc, files, notif).execute(data), 'Error transporting requested waste bags');
});
