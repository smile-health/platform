import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handoverTransportWasteSchema } from '../../../src/interfaces/http/request-schemas/handoverWasteTransport.schema';
import { handoverTransportExternalWasteSchema } from '../../../src/interfaces/http/request-schemas/handoverWasteTreatmentExternal.schema';
import { createWasteClassificationSchema } from '../../../src/interfaces/http/request-schemas/createWasteClassification.schema';
import { updateWasteClassificationSchema } from '../../../src/interfaces/http/request-schemas/updateWasteClassification.schema';
import { createPartnershipSchema } from '../../../src/interfaces/http/request-schemas/createPartnership.schema';
import { createDisposedBastSchema } from '../../../src/interfaces/http/request-schemas/createDisposedBast.schema';
import { mobileWasteFollowUpSchema } from '../../../src/interfaces/http/request-schemas/mobileWasteFollowUp.schema';

const parse = (schema: any, body: unknown) => schema.safeParse({ body, query: {}, params: {} });
const paths = (r: any) => r.error.issues.map((i: any) => i.path.join('.')).sort();
const msgOf = (r: any, p: string) => r.error.issues.find((i: any) => i.path.join('.') === p)?.message;

const T0 = '2026-01-02T03:04:05Z';

test('handoverWasteTransport: id grup dinormalkan dari string JSON / angka / array, tanggal wajib', () => {
  const base = { startTime: T0, handoverTimestamp: T0 };
  const r1 = parse(handoverTransportWasteSchema, { ...base, wasteTransportationGroupId: '[1,"2",3]' });
  assert.equal(r1.success, true);
  assert.deepEqual(r1.data.body.wasteTransportationGroupId, [1, 2, 3]);
  // angka sebagai string tunggal bukan array JSON -> ditolak, sedangkan angka asli dibungkus array
  assert.equal(parse(handoverTransportWasteSchema, { ...base, wasteTransportationGroupId: '7' }).success, false);
  assert.deepEqual(parse(handoverTransportWasteSchema, { ...base, wasteTransportationGroupId: 9 }).data.body.wasteTransportationGroupId, [9]);
  assert.deepEqual(parse(handoverTransportWasteSchema, { ...base, wasteTransportationExternalGroupId: '["5"]' }).data.body.wasteTransportationExternalGroupId, [5]);
  const bad = parse(handoverTransportWasteSchema, { ...base, wasteTransportationGroupId: 0 });
  assert.equal(bad.success, false);
  assert.equal(msgOf(bad, 'body.wasteTransportationGroupId.0'), 'wasteTransportationGroupId is required');
  // string non-JSON tetap string -> bukan array -> ditolak
  assert.equal(parse(handoverTransportWasteSchema, { ...base, wasteTransportationExternalGroupId: 'abc' }).success, false);
  assert.deepEqual(paths(parse(handoverTransportWasteSchema, {})), ['body.handoverTimestamp', 'body.startTime']);
  assert.equal(msgOf(parse(handoverTransportWasteSchema, { startTime: 'x', handoverTimestamp: T0 }), 'body.startTime'), 'treatmentStartTime must be a valid date');
});

test('handoverWasteTransport: koordinat string di-parse, isReadOnly string, field tipe salah ditolak', () => {
  const base = { startTime: T0, handoverTimestamp: 1767225600000 };
  const ok = parse(handoverTransportWasteSchema, { ...base, handoverLattitude: '-6.5', handoverLongitude: 'abc', isReadOnly: 'true', vehicleNumber: 'B 1', manifestDocNumber: 'M' });
  assert.equal(ok.success, true);
  assert.equal(ok.data.body.handoverLattitude, -6.5);
  assert.equal(ok.data.body.handoverLongitude, undefined);
  assert.equal(ok.data.body.isReadOnly, true);
  assert.equal(ok.data.body.handoverTimestamp.toISOString(), '2026-01-01T00:00:00.000Z');
  assert.equal(parse(handoverTransportWasteSchema, { ...base, isReadOnly: 'no' }).data.body.isReadOnly, false);
  const bad = parse(handoverTransportWasteSchema, { ...base, handoverLattitude: true, transporterVehicleId: -1, transporterOperatorId: 5, treatmentProviderId: 1.5, wasteBagQrCodeIds: [1] });
  assert.deepEqual(paths(bad), ['body.handoverLattitude', 'body.transporterOperatorId', 'body.transporterVehicleId', 'body.treatmentProviderId', 'body.wasteBagQrCodeIds.0']);
  assert.equal(msgOf(bad, 'body.transporterVehicleId'), 'transporterVehicleId must be a positive integer');
});

test('handoverWasteTreatmentExternal: grup eksternal dinormalkan dari JSON / angka / CSV', () => {
  const base = { startTime: T0, endTime: T0 };
  const get = (v: unknown) => parse(handoverTransportExternalWasteSchema, { ...base, wasteTransportationExternalGroupId: v });
  assert.deepEqual(get('[18467,18460]').data.body.wasteTransportationExternalGroupId, [18467, 18460]);
  assert.deepEqual(get(5).data.body.wasteTransportationExternalGroupId, [5]);
  assert.deepEqual(get('3').data.body.wasteTransportationExternalGroupId, [3]);
  assert.deepEqual(get('1, 2,x').data.body.wasteTransportationExternalGroupId, [1, 2]);
  assert.deepEqual(get([4]).data.body.wasteTransportationExternalGroupId, [4]);
  const empty = get([]);
  assert.equal(empty.success, false);
  assert.equal(msgOf(empty, 'body.wasteTransportationExternalGroupId'), 'wasteTransportationExternalGroupId is required');
  const bad = parse(handoverTransportExternalWasteSchema, { ...base, wasteBagQrCodeIds: [''], healthcareFacilityId: 0, handoverLattitude: '1', isReadOnly: 'x', transporterVehicleId: 0 });
  assert.deepEqual(paths(bad), ['body.handoverLattitude', 'body.healthcareFacilityId', 'body.isReadOnly', 'body.transporterVehicleId', 'body.wasteBagQrCodeIds.0']);
  assert.deepEqual(paths(parse(handoverTransportExternalWasteSchema, {})), ['body.endTime', 'body.startTime']);
});

const classification = {
  createdBy: 'u', wasteTypeId: 1, wasteGroupId: 2, wasteCharacteristicsId: 3, wasteCode: 'A01', wasteBagColorCode: 'YELLOW',
  useColdStorage: 1, allowHealthcareFacilityTreatment: false, disposalMethod: 'Landfill', hasMultipleTransporters: 0,
};

test('createWasteClassification: boolean/0-1 ditransformasi, default isActive, pesan per aturan', () => {
  const ok = parse(createWasteClassificationSchema, classification);
  assert.equal(ok.success, true, JSON.stringify(ok.error?.issues));
  assert.equal(ok.data.body.useColdStorage, true);
  assert.equal(ok.data.body.allowHealthcareFacilityTreatment, false);
  assert.equal(ok.data.body.hasMultipleTransporters, false);
  assert.equal(ok.data.body.isActive, false);

  const missing = parse(createWasteClassificationSchema, {});
  for (const p of ['body.wasteTypeId', 'body.wasteGroupId', 'body.wasteCharacteristicsId']) assert.ok(paths(missing).includes(p), p);
  assert.ok(paths(missing).includes('body.createdBy'));
  assert.ok(paths(missing).includes('body.useColdStorage'));

  assert.deepEqual(paths(parse(createWasteClassificationSchema, { ...classification, wasteTypeId: '1' })), ['body.wasteTypeId']);

  const bad = parse(createWasteClassificationSchema, {
    ...classification, wasteCode: 'x'.repeat(65), wasteBagColorCode: 'BLUE', storageRuleType: 'ANY', coldStorageMinHours: 0,
    tempStorageMaxHours: -1, effectiveFrom: '01-01-2026', treatmentMethod: 'm'.repeat(256), allowedVehicleTypes: 'BIKE', useColdStorage: 2, regionId: 0,
  });
  assert.deepEqual(paths(bad), ['body.allowedVehicleTypes', 'body.coldStorageMinHours', 'body.effectiveFrom', 'body.regionId', 'body.storageRuleType', 'body.tempStorageMaxHours', 'body.treatmentMethod', 'body.useColdStorage', 'body.wasteBagColorCode', 'body.wasteCode'].sort());
  assert.equal(msgOf(bad, 'body.wasteCode'), 'wasteCode max input 64 character');
  assert.equal(msgOf(bad, 'body.tempStorageMaxHours'), 'tempStorageMaxHours must be a non-negative integer (0 or more)');
  assert.equal(parse(createWasteClassificationSchema, { ...classification, tempStorageMaxHours: 0, allowedVehicleTypes: 'VAN', storageRuleType: 'RULE_BASED', effectiveFrom: '2026-01-31' }).success, true);
});

test('updateWasteClassification: id positif wajib, pesan eksplisit, bukan data create', () => {
  const r = parse(updateWasteClassificationSchema, { wasteTypeId: 0, wasteGroupId: -1 });
  assert.equal(r.success, false);
  assert.equal(msgOf(r, 'body.wasteTypeId'), 'wasteTypeId must be a positive integer');
  assert.equal(msgOf(r, 'body.wasteGroupId'), 'wasteGroupId must be a positive integer');
});

const partnership = { createdBy: 'u', partnershipStatus: 'ACTIVE', consumerId: 1, consumerType: 'HEALTHCARE_FACILITY', providerId: 2 };

test('createPartnership: default boolean, tanggal di-coerce, enum dan daftar klasifikasi divalidasi', () => {
  const ok = parse(createPartnershipSchema, { ...partnership, contractStartDate: '2026-01-01', providerType: 'RECYCLER', wasteClassification: [{ wasteClassificationId: 4, price: 100, providerTypes: 'LANDFILLER' }] });
  assert.equal(ok.success, true, JSON.stringify(ok.error?.issues));
  assert.ok(ok.data.body.contractStartDate instanceof Date);
  assert.equal(ok.data.body.hasIncinerator, false);
  assert.equal(ok.data.body.hasAutoclave, false);

  const none = parse(createPartnershipSchema, {});
  assert.deepEqual(paths(none), ['body.consumerId', 'body.consumerType', 'body.createdBy', 'body.partnershipStatus', 'body.providerId']);

  const bad = parse(createPartnershipSchema, {
    ...partnership, partnershipStatus: 'DONE', consumerType: 'X', providerType: 'Y', contractEndDate: 'bukan tanggal', consumerId: 0, pricePerKg: 1.5,
    wasteClassification: [{ wasteClassificationId: 0, providerTypes: 'TRANSPORTER' }],
  });
  assert.deepEqual(paths(bad), ['body.consumerId', 'body.consumerType', 'body.contractEndDate', 'body.partnershipStatus', 'body.pricePerKg', 'body.providerType', 'body.wasteClassification.0.providerTypes', 'body.wasteClassification.0.wasteClassificationId']);
  assert.equal(msgOf(parse(createPartnershipSchema, { ...partnership, wasteClassification: [] }), 'body.wasteClassification'), 'At least one wasteClassification is required');
  assert.deepEqual(paths(parse(createPartnershipSchema, { ...partnership, hasIncinerator: 'ya' })), ['body.hasIncinerator']);
});

const bast = {
  bast_no: 'B1', instruction_type_id: 1, instruction_type_label: 'L',
  sender: { address: 'a', entity_id: 1, entity_name: 'n', province_name: 'p', regency_name: 'r', status: 1, type: 2, type_label: 't' },
  disposal_items: [{ material_id: 1, material_name: 'm', qty: 3 }],
  user_created_by: { email: 'a@b.co', firstname: 'f', username: 'u', user_uuid: '123e4567-e89b-12d3-a456-426614174000' },
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};

test('createDisposedBast: payload BAST lengkap valid; tiap aturan bersarang ditolak dengan path-nya', () => {
  assert.equal(parse(createDisposedBastSchema, bast).success, true);
  const bad = parse(createDisposedBastSchema, {
    ...bast, bast_no: '', instruction_type_id: 1.5, disposal_items: [{ material_id: 1, material_name: '', qty: 0 }],
    sender: { ...bast.sender, address: '', status: 'x' }, user_created_by: { ...bast.user_created_by, email: 'nope', user_uuid: 'abc' },
    created_at: '01/01/2026', updated_at: 5,
  });
  assert.deepEqual(paths(bad), ['body.bast_no', 'body.created_at', 'body.disposal_items.0.material_name', 'body.disposal_items.0.qty', 'body.instruction_type_id', 'body.sender.address', 'body.sender.status', 'body.updated_at', 'body.user_created_by.email', 'body.user_created_by.user_uuid']);
  assert.equal(msgOf(bad, 'body.bast_no'), 'BAST number cannot be empty');
  assert.equal(msgOf(bad, 'body.disposal_items.0.qty'), 'Quantity must be greater than 0');
  assert.equal(msgOf(parse(createDisposedBastSchema, { ...bast, disposal_items: [] }), 'body.disposal_items'), 'At least one disposal item is required');
  assert.equal(parse(createDisposedBastSchema, {}).success, false);
});

test('mobileWasteFollowUp: aksi harus salah satu enum, waktu opsional tapi harus tanggal valid', () => {
  const ok = parse(mobileWasteFollowUpSchema, { wasteBagQrCodeIds: ['Q1'], actionType: 'COLD_STORAGE', startTime: T0, endTime: 1767225600000, transporterId: 3 });
  assert.equal(ok.success, true);
  assert.ok(ok.data.body.endTime instanceof Date);
  assert.equal(parse(mobileWasteFollowUpSchema, { wasteBagQrCodeIds: [], actionType: 'PYROLYSIS' }).success, true);
  const bad = parse(mobileWasteFollowUpSchema, { wasteBagQrCodeIds: [''], actionType: 'BURN', startTime: 'x', transporterVehicleId: 0, thirdPartyId: 1.2 });
  assert.deepEqual(paths(bad), ['body.actionType', 'body.startTime', 'body.thirdPartyId', 'body.transporterVehicleId', 'body.wasteBagQrCodeIds.0']);
  assert.equal(msgOf(bad, 'body.startTime'), 'startTime must be a valid date');
  assert.deepEqual(paths(parse(mobileWasteFollowUpSchema, {})), ['body.actionType', 'body.wasteBagQrCodeIds']);
});
