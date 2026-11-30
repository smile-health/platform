import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { silenceConsole } from '../../helpers/stubs';
import redis from '../../../src/infrastructure/cache/redis.client';
import { makeRes, tick } from '../../helpers/controllerHarness';
import { spyExecute, plainReq } from '../../helpers/useCaseSpy';
import GetAllSpeedWaste from '../../../src/application/use-cases/speed/GetAllSpeedWaste';
import GetSpeedWasteById from '../../../src/application/use-cases/speed/GetSpeedWasteById';
import GetSpeedWasteAggregate from '../../../src/application/use-cases/speed/GetSpeedWasteAggregate';
import GetAllSpeedTransportGroups from '../../../src/application/use-cases/speed/GetAllSpeedTransportGroups';
import GetSpeedTransportGroupByCode from '../../../src/application/use-cases/speed/GetSpeedTransportGroupByCode';
import GetAllSpeedOperators from '../../../src/application/use-cases/speed/GetAllSpeedOperators';
import GetAllSpeedTreatmentProviders from '../../../src/application/use-cases/speed/GetAllSpeedTreatmentProviders';
import HandoverSpeedTransportWaste from '../../../src/application/use-cases/speed/HandoverSpeedTransportWaste';
import HandoverSpeedTreatmentWaste from '../../../src/application/use-cases/speed/HandoverSpeedTreatmentWaste';

silenceConsole();
afterEach(() => mock.restoreAll());
after(() => redis.disconnect());

const waste = () => import('../../../src/interfaces/http/controllers/speedWasteController');
const handover = () => import('../../../src/interfaces/http/controllers/speedHandoverController');
const page = { total: 5, pages: 2, currentPage: 1, perPage: 3 };
const pagination = { total: 5, jumlah_halaman: 2, halaman_saat_ini: 1, per_halaman: 3 };

test('getAllSpeedWaste menerjemahkan query bahasa Indonesia ke filter use case', async () => {
  const { getAllSpeedWaste } = await waste();
  const calls = spyExecute(GetAllSpeedWaste, () => ({ data: [{ a: 1 }], pagination: page }));
  const res = makeRes();
  await getAllSpeedWaste(
    plainReq({
      query: {
        halaman: '2', batas: '20', id: '9', id_entitas: 'abc', nib: '123', id_pengangkut: '4',
        id_pihak_ketiga: '0', id_klasifikasi_limbah: '[1,2,"x"]', dimiliki_oleh: 'HF',
        status_limbah: 'DONE', kode_kantong_limbah: 'K1', id_jenis_limbah: '1, 2,x,',
        id_kelompok_limbah: '5', id_karakteristik_limbah: ',',
      },
    }),
    res,
  );
  assert.deepEqual(calls[0][0], {
    page: 2, limit: 20, id: 9, entityId: undefined, nib: '123', transporterId: 4, thirdPartyId: 0,
    wasteClassificationId: [1, 2], ownedBy: 'HF', wasteStatus: 'DONE', wasteBagCode: 'K1',
    wasteTypeId: [1, 2], wasteGroupId: [5], wasteCharacteristicsId: undefined,
  });
  assert.equal(res.events[0].k, 'success');
  assert.deepEqual(res.events[0].args, [[{ a: 1 }], { pagination, paginationKey: 'paginasi' }]);
});

test('getAllSpeedWaste: id_klasifikasi_limbah angka tunggal, JSON non-array, dan JSON rusak', async () => {
  const { getAllSpeedWaste } = await waste();
  const calls = spyExecute(GetAllSpeedWaste, () => ({ data: [], pagination: page }));
  for (const v of ['5', '{"a":1}', '[1', '']) await getAllSpeedWaste(plainReq({ query: { id_klasifikasi_limbah: v } }), makeRes());
  assert.deepEqual(calls.map((c) => c[0].wasteClassificationId), [[5], undefined, undefined, undefined]);
  assert.equal(calls[0][0].page, undefined);
  assert.equal(calls[0][0].id, undefined);
});

test('getAllSpeedWaste: error ditangani; non-Error memakai locale id', async () => {
  const { getAllSpeedWaste } = await waste();
  const boom = new Error('boom');
  spyExecute(GetAllSpeedWaste, () => { throw boom; });
  let res = makeRes();
  await getAllSpeedWaste(plainReq(), res);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  mock.method(GetAllSpeedWaste.prototype, 'execute', async () => { throw 42; });
  res = makeRes();
  await getAllSpeedWaste(plainReq(), res);
  assert.equal(res.events[0].args[0], 't:common.server-error:{"lng":"id"}');
});

test('getSpeedWasteById: ada -> success; tidak ada -> fail not-found; error -> res.error', async () => {
  const { getSpeedWasteById } = await waste();
  let calls = spyExecute(GetSpeedWasteById, () => ({ code: 'K1' }));
  let res = makeRes();
  await getSpeedWasteById(plainReq({ params: { kode_kantong_limbah: 'K1' } }), res);
  assert.deepEqual(calls[0][0], { wasteBagCode: 'K1' });
  assert.deepEqual(res.events, [{ k: 'success', args: [{ code: 'K1' }] }]);
  mock.restoreAll();
  spyExecute(GetSpeedWasteById, () => null);
  res = makeRes();
  await getSpeedWasteById(plainReq({ params: { kode_kantong_limbah: 'ZZ' } }), res);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['Limbah dengan kode ZZ tidak ditemukan', { isNotFoundError: true }] }]);
  mock.restoreAll();
  mock.method(GetSpeedWasteById.prototype, 'execute', async () => { throw 'str'; });
  res = makeRes();
  await getSpeedWasteById(plainReq(), res);
  assert.equal(res.events[0].args[0], 'str');
});

test('getSpeedWasteAggregate: envelope {kode,pesan,data} 200 dan 500', async () => {
  const { getSpeedWasteAggregate } = await waste();
  const calls = spyExecute(GetSpeedWasteAggregate, () => ({ total: 3 }));
  let res = makeRes();
  await getSpeedWasteAggregate(plainReq({ query: { tanggal_mulai: '2026-01-01', tanggal_akhir: '2026-02-01', id_entitas: '8', nib: 'N' } }), res);
  assert.deepEqual(calls[0][0], { startDate: '2026-01-01', endDate: '2026-02-01', entityId: 8, nib: 'N' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { kode: 200, pesan: 'Success Get Detail Aggregate', data: { total: 3 } });
  mock.restoreAll();
  mock.method(GetSpeedWasteAggregate.prototype, 'execute', async () => { throw new Error('gagal'); });
  res = makeRes();
  await getSpeedWasteAggregate(plainReq(), res);
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { kode: 500, pesan: 'gagal', data: null });
  mock.restoreAll();
  mock.method(GetSpeedWasteAggregate.prototype, 'execute', async () => { throw 1; });
  res = makeRes();
  await getSpeedWasteAggregate(plainReq(), res);
  assert.equal(res.body.pesan, 't:common.server-error:{"lng":"id"}');
});

test('speed handover: daftar grup pengangkutan, pagination Indonesia', async () => {
  const { getAllSpeedTransportGroups, getSpeedTransportGroupByCode } = await handover();
  const calls = spyExecute(GetAllSpeedTransportGroups, () => ({ data: [1], pagination: page }));
  let res = makeRes();
  await getAllSpeedTransportGroups(plainReq({ query: { halaman: '3', batas: '5', id_entitas: '', nib: 'n', status_limbah: 's', tanggal_mulai: 'a', tanggal_akhir: 'b' } }), res);
  assert.deepEqual(calls[0][0], { page: 3, limit: 5, entityId: undefined, nib: 'n', wasteStatus: 's', startDate: 'a', endDate: 'b' });
  assert.deepEqual(res.events[0].args, [[1], { pagination, paginationKey: 'paginasi' }]);
  mock.restoreAll();
  mock.method(GetAllSpeedTransportGroups.prototype, 'execute', async () => { throw new Error('x'); });
  res = makeRes();
  await getAllSpeedTransportGroups(plainReq(), res);
  assert.equal(res.events[0].k, 'error');

  mock.restoreAll();
  spyExecute(GetSpeedTransportGroupByCode, () => null);
  res = makeRes();
  await getSpeedTransportGroupByCode(plainReq({ params: { kode_grup_pengangkutan: 'G9' } }), res);
  assert.deepEqual(res.events[0].args, ['Grup pengangkutan dengan kode G9 tidak ditemukan', { isNotFoundError: true }]);
  mock.restoreAll();
  const c2 = spyExecute(GetSpeedTransportGroupByCode, () => ({ g: 1 }));
  res = makeRes();
  await getSpeedTransportGroupByCode(plainReq({ params: { kode_grup_pengangkutan: 'G1' } }), res);
  assert.deepEqual(c2[0][0], { groupCode: 'G1' });
  assert.deepEqual(res.events, [{ k: 'success', args: [{ g: 1 }] }]);
});

test('getAllSpeedOperators: wajib id_entitas atau nib', async () => {
  const { getAllSpeedOperators } = await handover();
  const calls = spyExecute(GetAllSpeedOperators, () => [1]);
  let res = makeRes();
  await getAllSpeedOperators(plainReq({ query: { peran: 'X' } }), res);
  assert.deepEqual(res.events[0].args, ['Salah satu dari id_entitas atau nib wajib diisi', { isValidationError: true }]);
  assert.equal(calls.length, 0);
  res = makeRes();
  await getAllSpeedOperators(plainReq({ query: { id_entitas: '0' } }), res);
  assert.equal(res.events[0].k, 'fail');
  res = makeRes();
  await getAllSpeedOperators(plainReq({ query: { id_entitas: '4', peran: 'DRIVER' } }), res);
  assert.deepEqual(calls[0][0], { entityId: 4, nib: undefined, role: 'DRIVER' });
  res = makeRes();
  await getAllSpeedOperators(plainReq({ query: { nib: 'N1' } }), res);
  assert.deepEqual(calls[1][0], { entityId: undefined, nib: 'N1', role: undefined });
  assert.deepEqual(res.events[0], { k: 'success', args: [[1]] });
  mock.restoreAll();
  mock.method(GetAllSpeedOperators.prototype, 'execute', async () => { throw 5; });
  res = makeRes();
  await getAllSpeedOperators(plainReq({ query: { nib: 'N1' } }), res);
  assert.equal(res.events[0].args[0], 't:common.server-error:{"lng":"id"}');
});

test('getAllSpeedTreatmentProviders: filter + pagination', async () => {
  const { getAllSpeedTreatmentProviders } = await handover();
  const calls = spyExecute(GetAllSpeedTreatmentProviders, () => ({ data: ['p'], pagination: page }));
  const res = makeRes();
  await getAllSpeedTreatmentProviders(plainReq({ query: { halaman: '1', batas: '9', kata_kunci: 'abc', nib: 'n' } }), res);
  assert.deepEqual(calls[0][0], { page: 1, limit: 9, keyword: 'abc', nib: 'n' });
  assert.deepEqual(res.events[0].args, [['p'], { pagination, paginationKey: 'paginasi' }]);
  mock.restoreAll();
  mock.method(GetAllSpeedTreatmentProviders.prototype, 'execute', async () => { throw new Error('e'); });
  const r2 = makeRes();
  await getAllSpeedTreatmentProviders(plainReq(), r2);
  assert.equal(r2.events[0].k, 'error');
});

test('handoverSpeedTransport: tanpa user -> fail; hasil string dipetakan ke pesan Indonesia', async () => {
  const { handoverSpeedTransport } = await handover();
  let res = makeRes();
  await handoverSpeedTransport(plainReq({ user: undefined }), res);
  assert.deepEqual(res.events[0], { k: 'fail', args: ['t:common.user-info-not-found:{"lng":"id"}', { isValidationError: true }] });

  const answers: Record<string, unknown> = { r: 'VEHICLE_NOT_FOUND' };
  const calls = spyExecute(HandoverSpeedTransportWaste, () => answers.r);
  const body = {
    kode_grup_pengangkutan: ['G1', 'G2'], id_entitas: '3', nib: 'N', nomor_kendaraan: 'B1', id_operator_pengangkut: 77,
    nomor_dokumen_manifest: 'M1', lintang: '1.5', bujur: '0', waktu_serah_terima: '2026-01-01T00:00:00Z',
    waktu_mulai: '2026-01-02T00:00:00Z', hanya_baca: 'true',
  };
  const file = { originalname: 'a.pdf', buffer: Buffer.from('x'), mimetype: 'application/pdf' };
  res = makeRes();
  await handoverSpeedTransport(plainReq({ body, file }), res);
  assert.deepEqual(res.events[0].args, ['Kendaraan tidak ditemukan', { isValidationError: true }]);
  const arg = calls[0][0];
  assert.deepEqual(arg.groupCodes, ['G1', 'G2']);
  assert.equal(arg.entityId, 3);
  assert.equal(arg.vehicleNumber, 'B1');
  assert.equal(arg.transporterOperatorId, '77');
  assert.equal(arg.latitude, 1.5);
  assert.equal(arg.longitude, 0);
  assert.equal(arg.isReadOnly, true);
  assert.equal(arg.transporterId, 7);
  assert.equal(arg.transporterUpdatedBy, 'uuid-1');
  assert.equal(arg.manifestFile.originalname, 'a.pdf');
  assert.equal(arg.handoverTimestamp.toISOString(), '2026-01-01T00:00:00.000Z');

  for (const [code, msg] of [['INVALID_GROUP_IDS', 'Kode grup pengangkutan tidak valid'], ['NOT_FOUND', 'Data tidak ditemukan'], ['NO_WASTE_BAGS_UPDATED', 'Tidak ada kantong limbah yang berhasil diperbarui'], ['LAINNYA', 'LAINNYA']]) {
    answers.r = code;
    res = makeRes();
    await handoverSpeedTransport(plainReq({ body: { nomor_kendaraan: 'B' } }), res);
    assert.equal(res.events[0].args[0], msg);
  }
  const noFile = calls[calls.length - 1][0];
  assert.equal(noFile.manifestFile, undefined);
  assert.deepEqual(noFile.groupCodes, []);
  assert.equal(noFile.latitude, undefined);
  assert.equal(noFile.isReadOnly, undefined);

  answers.r = { ok: true };
  res = makeRes();
  await handoverSpeedTransport(plainReq({ body: { nomor_kendaraan: 'B', kode_grup_pengangkutan: 'G1', hanya_baca: 'no' } }), res);
  assert.deepEqual(res.events[0], { k: 'success', args: [{ ok: true }] });
  assert.deepEqual(calls[calls.length - 1][0].groupCodes, ['G1']);
  assert.equal(calls[calls.length - 1][0].isReadOnly, false);
  mock.restoreAll();
  mock.method(HandoverSpeedTransportWaste.prototype, 'execute', async () => { throw 9; });
  res = makeRes();
  await handoverSpeedTransport(plainReq({ body: { nomor_kendaraan: 'B' } }), res);
  assert.equal(res.events[0].args[0], 't:common.server-error:{"lng":"id"}');
});

test('handoverSpeedTreatment: tanpa user, kode error terpetakan, sukses, error', async () => {
  const { handoverSpeedTreatment } = await handover();
  let res = makeRes();
  await handoverSpeedTreatment(plainReq({ user: null }), res);
  assert.equal(res.events[0].k, 'fail');
  let answer: unknown = 'TRANSPORTATION_GROUP_NOT_FOUND';
  const calls = spyExecute(HandoverSpeedTreatmentWaste, () => answer);
  const body = {
    kode_grup_pengangkutan: 'G1', id_pihak_ketiga: '5', nib: 'N', id_lokasi_pengolahan: '12', id_operator_pengangkut: 'op',
    waktu_mulai_pengolahan: '2026-03-01T00:00:00Z', waktu_akhir_pengolahan: '2026-03-02T00:00:00Z',
  };
  res = makeRes();
  await handoverSpeedTreatment(plainReq({ body }), res);
  assert.deepEqual(res.events[0].args, ['Grup pengangkutan tidak ditemukan', { isValidationError: true }]);
  assert.deepEqual(calls[0][0].groupCodes, ['G1']);
  assert.equal(calls[0][0].thirdPartyId, 5);
  assert.equal(calls[0][0].treatmentLocationId, 12);
  assert.equal(calls[0][0].updatedBy, 'uuid-1');
  for (const [code, msg] of [['INVALID_GROUP_IDS', 'Kode grup pengangkutan tidak valid'], ['NOT_FOUND', 'Data tidak ditemukan'], ['WASTE_TRANSPORTATION_GROUP_NOT_FOUND', 'Grup pengangkutan tidak ditemukan'], ['OTHER', 'OTHER']]) {
    answer = code;
    res = makeRes();
    await handoverSpeedTreatment(plainReq({ body }), res);
    assert.equal(res.events[0].args[0], msg);
  }
  answer = { done: 1 };
  res = makeRes();
  await handoverSpeedTreatment(plainReq({ body }), res);
  assert.deepEqual(res.events[0], { k: 'success', args: [{ done: 1 }] });
  mock.restoreAll();
  const boom = new Error('b');
  mock.method(HandoverSpeedTreatmentWaste.prototype, 'execute', async () => { throw boom; });
  res = makeRes();
  await handoverSpeedTreatment(plainReq({ body }), res);
  assert.equal(res.events[0].args[0], boom);
  mock.restoreAll();
  mock.method(HandoverSpeedTreatmentWaste.prototype, 'execute', async () => { throw 3; });
  res = makeRes();
  await handoverSpeedTreatment(plainReq({ body }), res);
  assert.equal(res.events[0].args[0], 't:common.server-error:{"lng":"id"}');
  await tick();
});
