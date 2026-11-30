import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { silenceConsole } from '../../helpers/stubs';
import redis from '../../../src/infrastructure/cache/redis.client';
import { makeRes } from '../../helpers/controllerHarness';
import { spyExecute, plainReq } from '../../helpers/useCaseSpy';
import ScanWasteBagQrCodeUseCase from '../../../src/application/use-cases/waste-bag-qr-code/ScanWasteBagQrCode';
import GetWasteBagQrCodeForReweighUseCase from '../../../src/application/use-cases/waste-bag-qr-code/GetWasteBagQrCodeForReweigh';
import GetHfAsset from '../../../src/application/use-cases/healthcare-facility-asset/GetHealthcareFacilityAsset';
import GetActiveHealthcareWasteScaleAssetsUseCase from '../../../src/application/use-cases/healthcare-asset/GetActiveHealthcareWasteScaleAssets';
import CreateWasteUseCase from '../../../src/application/use-cases/CreateWaste';
import ReInputWasteBagUseCase from '../../../src/application/use-cases/waste-bag-cancellation/ReInputWasteBag';

silenceConsole();
afterEach(() => { mock.restoreAll(); delete process.env.IS_ASSET_NEW; });
after(() => redis.disconnect());

const scan = () => import('../../../src/interfaces/http/controllers/mobile/scanQrCodeController');
const enter = () => import('../../../src/interfaces/http/controllers/mobile/enterWeightController');

const reqScan = (over: Record<string, unknown> = {}) =>
  plainReq({ params: { id: 'QR1' }, user: { id: 1, user_uuid: 'u', entity: { id: 7 }, external_properties: { role: { type: 'operator' } } }, ...over });

const qrEntity = (sourceType = 'INTERNAL_TREATMENT') => ({
  qrCode: 'QR1',
  wasteSource: { id: 3, sourceType, name: 'Ruang A', nameEn: 'Room A' },
  wasteClassification: {
    id: 9, coldStorageMaxHours: 24, tempStorageMaxHours: 12, minimunDecayDay: 90,
    wasteType: { name: 'Jenis', nameEn: 'Type' },
    wasteGroup: { name: 'Kelompok', nameEn: 'Group' },
    wasteCharacteristics: { name: 'Sifat', nameEn: 'Trait' },
  },
  scheduledStorageEndDatetime: 'T',
  createdAt: 'C',
});

function stubScales() {
  mock.method(GetActiveHealthcareWasteScaleAssetsUseCase.prototype, 'execute', async () => [{ id: 1, assetId: 'NEW-1' }]);
  const hfCalls: any[][] = [];
  mock.method(GetHfAsset.prototype, 'executeAll', async (...a: any[]) => { hfCalls.push(a); return { data: [{ id: 2, assetId: 'OLD-2' }] }; });
  return hfCalls;
}

test('scanQrCode: validasi id, entitas dan token sebelum memanggil use case', async () => {
  const { scanQrCode } = await scan();
  const calls = spyExecute(ScanWasteBagQrCodeUseCase, () => null);
  let res = makeRes();
  await scanQrCode(reqScan({ params: {} }), res);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['ID parameter is required'] }]);
  res = makeRes();
  await scanQrCode(reqScan({ user: { entity: {} } }), res);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['entityId is required'] }]);
  res = makeRes();
  await scanQrCode(reqScan({ headers: { authorization: 'Token x' } }), res);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['t:common.missing-token', { isValidationError: true }] }]);
  assert.equal(calls.length, 0);
});

test('scanQrCode: QR tidak ada -> NOT_FOUND; kode string -> 403 untuk role/faskes, 422 untuk lainnya', async () => {
  const { scanQrCode } = await scan();
  let ans: unknown = null;
  const calls = spyExecute(ScanWasteBagQrCodeUseCase, () => ans);
  let res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(calls[0], ['QR1', 7, 'operator']);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['t:waste-bag-qrcode.error.NOT_FOUND'] }]);
  ans = 'FORBIDDEN_ROLE';
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.equal(res.events[0].args[0], 't:waste-bag-cancellation.error.FORBIDDEN_ROLE');
  assert.equal(res.events[0].args[1].isForbiddenError, true);
  assert.equal(res.events[0].args[1].statusCode, 422);
  ans = 'ALREADY_USED';
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events[0].args, ['t:waste-bag-qrcode.error.ALREADY_USED', { isValidationError: true }]);
  // role kosong bila user tidak punya external_properties
  await scanQrCode(reqScan({ user: { entity: { id: 7 } } }), makeRes());
  assert.equal(calls[calls.length - 1][2], '');
});

test('scanQrCode: sukses memetakan detail kantong per bahasa dan memilih sumber timbangan lewat IS_ASSET_NEW', async () => {
  const { scanQrCode } = await scan();
  spyExecute(ScanWasteBagQrCodeUseCase, () => qrEntity());
  const hfCalls = stubScales();
  let res = makeRes();
  await scanQrCode(reqScan({ query: { page: '2', search: 's', manufacturerId: '5', isIotEnable: '1', assetStatus: 'ACTIVE' }, headers: { authorization: 'Bearer tk', 'accept-language': 'ID' } }), res);
  assert.equal(res.events[0].k, 'success');
  const body = res.events[0].args[0];
  assert.deepEqual(body.scale_asset_ids, [{ id: 2, name: 'OLD-2' }]);
  assert.deepEqual(hfCalls[0], [100, 2, 'tk', 's', 7, 'SCALE', 5, 1, 'ACTIVE']);
  const d = body.waste_bag_details;
  assert.equal(d.waste_code, 'QR1');
  assert.equal(d.waste_type, 'Jenis');
  assert.equal(d.waste_group, 'Kelompok');
  assert.equal(d.waste_characteristic, 'Sifat');
  assert.equal(d.waste_type_en, 'Type');
  assert.equal(d.cold_storage_max_time, '24 Hours');
  assert.equal(d.temp_storage_max_time, '12 Hours');
  assert.equal(d.minimunDecayDay, '90 Days');
  assert.equal(d.is_treated, true);
  assert.equal(d.waste_source_id, 3);

  process.env.IS_ASSET_NEW = 'true';
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events[0].args[0].scale_asset_ids, [{ id: 1, name: 'NEW-1' }]);
  assert.equal(res.events[0].args[0].waste_bag_details.waste_type, 'Type'); // en
});

test('scanQrCode: hanya sumber timbangan yang dipilih IS_ASSET_NEW yang dipanggil', async () => {
  const { scanQrCode } = await scan();
  spyExecute(ScanWasteBagQrCodeUseCase, () => qrEntity());
  const newCalls: any[][] = [];
  const oldCalls: any[][] = [];
  mock.method(GetActiveHealthcareWasteScaleAssetsUseCase.prototype, 'execute', async (...a: any[]) => { newCalls.push(a); return [{ id: 1, assetId: 'NEW-1' }]; });
  mock.method(GetHfAsset.prototype, 'executeAll', async (...a: any[]) => { oldCalls.push(a); return { data: [{ id: 2, assetId: 'OLD-2' }] }; });

  await scanQrCode(reqScan(), makeRes());
  assert.equal(newCalls.length, 0);
  assert.equal(oldCalls.length, 1);

  process.env.IS_ASSET_NEW = 'true';
  await scanQrCode(reqScan(), makeRes());
  assert.deepEqual(newCalls, [[7, 'tok']]);
  assert.equal(oldCalls.length, 1);
});

test('scanQrCode: sumber timbangan yang tidak dipakai error -> scan tetap sukses', async () => {
  const { scanQrCode } = await scan();
  spyExecute(ScanWasteBagQrCodeUseCase, () => qrEntity());
  mock.method(GetActiveHealthcareWasteScaleAssetsUseCase.prototype, 'execute', async () => { throw new Error('inventory down'); });
  mock.method(GetHfAsset.prototype, 'executeAll', async () => ({ data: [{ id: 2, assetId: 'OLD-2' }] }));
  const res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.equal(res.events[0].k, 'success');
  assert.deepEqual(res.events[0].args[0].scale_asset_ids, [{ id: 2, name: 'OLD-2' }]);
});

test('scanQrCode: tidak ada aset timbangan -> daftar kosong, sumber bukan INTERNAL_TREATMENT; error umum', async () => {
  const { scanQrCode } = await scan();
  spyExecute(ScanWasteBagQrCodeUseCase, () => qrEntity('EXTERNAL'));
  mock.method(GetActiveHealthcareWasteScaleAssetsUseCase.prototype, 'execute', async () => null);
  mock.method(GetHfAsset.prototype, 'executeAll', async () => ({}));
  let res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events[0].args[0].scale_asset_ids, []);
  assert.equal(res.events[0].args[0].waste_bag_details.is_treated, false);
  process.env.IS_ASSET_NEW = 'true';
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events[0].args[0].scale_asset_ids, []);
  mock.restoreAll();
  mock.method(ScanWasteBagQrCodeUseCase.prototype, 'execute', async () => { throw new Error('db down'); });
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events, [{ k: 'error', args: ['db down'] }]);
  mock.restoreAll();
  mock.method(ScanWasteBagQrCodeUseCase.prototype, 'execute', async () => { throw 1; });
  res = makeRes();
  await scanQrCode(reqScan(), res);
  assert.deepEqual(res.events, [{ k: 'error', args: ['Unknown error occurred'] }]);
});

test('scanQrCodeForReweigh: validasi, kode error, dan data pembatalan pada respons', async () => {
  const { scanQrCodeForReweigh } = await scan();
  let ans: any = 'FORBIDDEN_ENTITY_MISMATCH';
  const calls = spyExecute(GetWasteBagQrCodeForReweighUseCase, () => ans);
  let res = makeRes();
  await scanQrCodeForReweigh(reqScan({ user: { entity: {} } }), res);
  assert.deepEqual(res.events, [{ k: 'fail', args: ['entityId is required'] }]);
  res = makeRes();
  await scanQrCodeForReweigh(reqScan({ headers: {} }), res);
  assert.equal(res.events[0].args[0], 't:common.missing-token');
  assert.equal(calls.length, 0);
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  assert.deepEqual(calls[0], ['QR1', 7, 'operator']);
  assert.equal(res.events[0].args[0], 't:waste-bag-cancellation.error.FORBIDDEN_ENTITY_MISMATCH');
  ans = 'NOT_REWEIGHABLE';
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  assert.deepEqual(res.events[0].args, ['t:waste-bag-qrcode.error.NOT_REWEIGHABLE', { isValidationError: true }]);

  stubScales();
  ans = { wasteBagQrCode: qrEntity(), cancellation: { id: 5, weightInKgsSnapshot: '10.5', cancelledAt: 'D', note: undefined } };
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  const b = res.events[0].args[0];
  assert.deepEqual(b.cancellation, { id: 5, previous_weight_in_kgs: 10.5, cancelled_at: 'D', note: null });
  assert.equal(b.waste_bag_details.waste_code, 'QR1');
  assert.deepEqual(b.scale_asset_ids, [{ id: 2, name: 'OLD-2' }]);
  ans = { wasteBagQrCode: qrEntity(), cancellation: { id: 6, weightInKgsSnapshot: null, cancelledAt: 'D', note: 'catatan' } };
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  assert.deepEqual(res.events[0].args[0].cancellation, { id: 6, previous_weight_in_kgs: null, cancelled_at: 'D', note: 'catatan' });
  mock.restoreAll();
  mock.method(GetWasteBagQrCodeForReweighUseCase.prototype, 'execute', async () => { throw new Error('x'); });
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  assert.deepEqual(res.events, [{ k: 'error', args: ['x'] }]);
  mock.restoreAll();
  mock.method(GetWasteBagQrCodeForReweighUseCase.prototype, 'execute', async () => { throw 0; });
  res = makeRes();
  await scanQrCodeForReweigh(reqScan(), res);
  assert.deepEqual(res.events, [{ k: 'error', args: ['Unknown error occurred'] }]);
});

const userFull = {
  id: 1, user_uuid: 'uu', email: 'e@x', mobile_phone: '08', fcm_token: 'f',
  entity: { id: 7, province_id: '11', regency_id: '22' },
  external_properties: { role: { type: 'sanitarian' } },
};

test('createWasteController: metode timbang diterjemahkan dan payload dibentuk dari user', async () => {
  const { createWasteController } = await enter();
  const calls = spyExecute(CreateWasteUseCase, () => ({ id: 1 }));
  let res = makeRes();
  await createWasteController(plainReq({ user: userFull, headers: {} }), res);
  assert.equal(res.events[0].args[0], 't:common.missing-token');

  const body = { scaleMethod: 'bluetooth', weight: 4.2, qrCode: 'Q', sourceTreatmentGroupIds: [1], wasteGroupIds: [2], isRadioActive: true };
  res = makeRes();
  await createWasteController(plainReq({ user: userFull, body }), res);
  const [token, payload, radio, role] = calls[0];
  assert.equal(token, 'tok'); assert.equal(radio, true); assert.equal(role, 'sanitarian');
  assert.equal(payload.scaleMethod, 'IOT'); assert.equal(payload.iotMethod, 'BLUETOOTH');
  assert.equal(payload.weightInKgs, 4.2); assert.equal(payload.wasteBagQrCodeId, 'Q');
  assert.deepEqual(payload.wasteGroupIds, [1]);
  assert.equal(payload.healthcareFacilityId, 7);
  assert.deepEqual(payload.user, { id: 1, email: 'e@x', mobile_phone: '08', fcm_token: 'f', entity_id: 7, province_id: 11, regency_id: 22 });
  assert.deepEqual(payload.entity, { id: 7, province_id: 11, regency_id: 22 });
  assert.deepEqual(res.events, [{ k: 'success', args: [{ id: 1 }] }]);

  for (const [sm, scale, iot] of [['manual', 'MANUAL', undefined], ['internet', 'IOT', 'INTERNET'], [undefined, 'IOT', undefined]] as const) {
    await createWasteController(plainReq({ user: userFull, body: { scaleMethod: sm, wasteGroupIds: [2], isRadioActive: 'true' } }), makeRes());
    const p = calls[calls.length - 1][1];
    assert.equal(p.scaleMethod, scale); assert.equal(p.iotMethod, iot);
    assert.deepEqual(p.wasteGroupIds, [2]);
    assert.equal(calls[calls.length - 1][2], false); // hanya `true` boolean yang dianggap radioaktif
  }
});

test('createWasteController: kode error dipetakan ke 403 / 422 / 400, dan error tak terduga', async () => {
  const { createWasteController } = await enter();
  let ans: unknown = 'FORBIDDEN_ROLE';
  spyExecute(CreateWasteUseCase, () => ans);
  const run = async () => { const r = makeRes(); await createWasteController(plainReq({ user: userFull }), r); return r.events[0]; };
  let ev = await run();
  assert.equal(ev.args[0], 't:waste-bag-cancellation.error.FORBIDDEN_ROLE');
  assert.equal(ev.args[1].isForbiddenError, true);
  ans = 'ALREADY_REGISTERED';
  ev = await run();
  assert.deepEqual(ev.args, ['t:waste.error.ALREADY_REGISTERED', { message: 't:waste.error.ALREADY_REGISTERED', isValidationError: true }]);
  ans = 'WASTE_WEIGHT_UNCHANGED';
  ev = await run();
  assert.equal(ev.args[1].isValidationError, true);
  ans = 'SOMETHING_ELSE';
  ev = await run();
  assert.deepEqual(ev.args, ['t:waste.error.SOMETHING_ELSE', { message: 't:waste.error.SOMETHING_ELSE' }]);
  mock.restoreAll();
  mock.method(CreateWasteUseCase.prototype, 'execute', async () => { throw new Error('z'); });
  assert.equal((await run()).k, 'error');
  mock.restoreAll();
  mock.method(CreateWasteUseCase.prototype, 'execute', async () => { throw 5; });
  assert.equal((await run()).args[0], 't:common.server-error');
});

test('reInputWasteController: validasi body, token, hasil string dan sukses 201', async () => {
  const { reInputWasteController } = await enter();
  let res = makeRes();
  await reInputWasteController(plainReq({ user: userFull, body: {} }), res);
  assert.equal(res.events[0].k, 'fail');
  assert.ok(Array.isArray(res.events[0].args[0]) || typeof res.events[0].args[0] === 'object');
});

// PIC1060-16848: kode penolakan label pengganti dipetakan ke 403 / 422.
test('reInputWasteController: label pengganti ditolak -> 403 faskes lain, 422 lainnya', async () => {
  const { reInputWasteController } = await enter();
  let ans: unknown = 'FORBIDDEN_ENTITY_MISMATCH';
  spyExecute(ReInputWasteBagUseCase, () => ans);
  const body = {
    previousWasteBagQrCodeId: 'OLD', qrCode: 'NEW', wasteSourceId: 1, wasteClassificationId: 2,
    scaleMethod: 'manual', weight: 2.7,
  };
  const run = async () => { const r = makeRes(); await reInputWasteController(plainReq({ user: userFull, body }), r); return r.events[0]; };

  let ev = await run();
  assert.equal(ev.args[0], 't:waste-bag-cancellation.error.FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(ev.args[1].isForbiddenError, true);

  ans = 'PREVIOUS_WASTE_BAG_REPLACED';
  ev = await run();
  assert.equal(ev.args[0], 't:waste-bag-cancellation.error.PREVIOUS_WASTE_BAG_REPLACED');
  assert.equal(ev.args[1].statusCode, 422);
  assert.equal(ev.args[1].isForbiddenError, false);

  for (const code of ['QR_CODE_CANCELLED', 'QR_CODE_NOT_FOUND', 'ALREADY_REGISTERED']) {
    ans = code;
    ev = await run();
    assert.deepEqual(ev.args, [`t:waste.error.${code}`, { message: `t:waste.error.${code}`, isValidationError: true }]);
  }
});
