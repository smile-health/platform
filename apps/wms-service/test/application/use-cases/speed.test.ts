import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapWasteToSpeedResponse, toKlasifikasiLimbah, toRiwayatLog } from '../../../src/application/use-cases/speed/mapWasteToSpeedResponse';
import { mapTransportGroupToSpeedResponse } from '../../../src/application/use-cases/speed/mapTransportGroupToSpeedResponse';
import { mapEntityToSpeedResponse } from '../../../src/application/use-cases/speed/mapEntityToSpeedResponse';
import GetAllSpeedWaste from '../../../src/application/use-cases/speed/GetAllSpeedWaste';
import GetSpeedWasteById from '../../../src/application/use-cases/speed/GetSpeedWasteById';
import GetSpeedWasteAggregate from '../../../src/application/use-cases/speed/GetSpeedWasteAggregate';
import GetSpeedEntityByNib from '../../../src/application/use-cases/speed/GetSpeedEntityByNib';
import GetAllSpeedEntities from '../../../src/application/use-cases/speed/GetAllSpeedEntities';
import GetAllSpeedOperators from '../../../src/application/use-cases/speed/GetAllSpeedOperators';
import GetAllSpeedTransportGroups from '../../../src/application/use-cases/speed/GetAllSpeedTransportGroups';
import GetAllSpeedTreatmentProviders from '../../../src/application/use-cases/speed/GetAllSpeedTreatmentProviders';
import GetSpeedTransportGroupByCode from '../../../src/application/use-cases/speed/GetSpeedTransportGroupByCode';
import HandoverSpeedTransportWaste from '../../../src/application/use-cases/speed/HandoverSpeedTransportWaste';
import HandoverSpeedTreatmentWaste from '../../../src/application/use-cases/speed/HandoverSpeedTreatmentWaste';
import { fake, callsOf, rejects } from '../../helpers/stubs';

const d = new Date('2026-01-02T03:04:05Z');
const classification: any = { id: 1, wasteTypeId: 2, wasteTypeName: 'T', wasteGroupId: 3, wasteGroupName: 'G', wasteCharacteristicId: 4, wasteCharacteristicName: 'C', wasteCode: 'B3', wasteBagColorCode: '#ff0', useColdStorage: true };
const waste = (over: any = {}): any => ({
  id: 7, wasteBagCode: 'WB-7', entityId: 9, entityName: 'RS A',
  location: { provinceId: 1, provinceName: 'P', regencyId: 2, regencyName: 'R', districtId: 3, districtName: 'D' },
  wasteClassification: classification, transporterId: 5, transporterName: 'Tr', thirdPartyId: null, thirdPartyName: null, vehicleNumber: 'B 1',
  ownedBy: 'HF', weightInKgs: 2.5, weightInTons: 0.0025, wasteStatus: 'IN_TRANSIT', wasteStatusUpdatedAt: d, wasteStatusUpdatedBy: 'u',
  transportationStatus: null, transportationStatusUpdatedAt: null, transportationStatusUpdatedBy: null,
  createdAt: d, createdBy: 'c', updatedAt: null, updatedBy: null, storageStartTimestamp: null, actualStorageEndDatetime: null,
  isTreated: false, isDisposed: false, binNumber: 'BIN', iotMethod: 'scale', manifestDocNumber: 'M1', manifestDocPath: '/m', treatmentStartTime: null,
  treatmentEndTime: null, treatmentLocationId: null, bastNo: null, logHistory: [{ status: 'NEW', action: 'CREATED', date: d }], ...over,
});

test('toKlasifikasiLimbah maps fields to Indonesian keys and null stays null', () => {
  assert.equal(toKlasifikasiLimbah(null), null);
  assert.deepEqual(toKlasifikasiLimbah(classification), {
    id: 1, id_jenis_limbah: 2, nama_jenis_limbah: 'T', id_kelompok_limbah: 3, nama_kelompok_limbah: 'G',
    id_karakteristik_limbah: 4, nama_karakteristik_limbah: 'C', kode_limbah: 'B3', kode_warna_kantong: '#ff0', gunakan_penyimpanan_dingin: true,
  });
});

test('toRiwayatLog renames fields', () => {
  assert.deepEqual(toRiwayatLog([{ status: 'S', action: 'A', date: d }] as any), [{ status: 'S', aksi: 'A', tanggal: d }]);
});

test('mapWasteToSpeedResponse: list shape omits log and nib', () => {
  const r = mapWasteToSpeedResponse(waste(), false);
  assert.equal(r.kode_kantong_limbah, 'WB-7');
  assert.equal(r.lokasi.nama_kecamatan, 'D');
  assert.equal(r.berat_kg, 2.5);
  assert.equal(r.klasifikasi_limbah?.kode_limbah, 'B3');
  assert.ok(!('riwayat_log' in r));
  assert.ok(!('nib' in r));
});

test('mapWasteToSpeedResponse: detail includes log history and nib (even null)', () => {
  const r = mapWasteToSpeedResponse(waste({ entityNib: null }), true);
  assert.deepEqual(r.riwayat_log, [{ status: 'NEW', aksi: 'CREATED', tanggal: d }]);
  assert.equal(r.nib, null);
  assert.deepEqual(mapWasteToSpeedResponse(waste({ logHistory: undefined, entityNib: 'N1' }), true).riwayat_log, []);
  assert.equal(mapWasteToSpeedResponse(waste({ entityNib: 'N1' }), false).nib, 'N1');
});

const group = (): any => ({
  id: 1, groupCode: 'G-1', entityId: 2, entityName: 'RS', entityNib: 'N', totalBags: 2, totalWeightInKgs: 5, totalWeightInTons: 0.005, wasteStatus: 'READY_FOR_TRANSPORT',
  transporterId: 3, transporterName: 'T', createdAt: d, wasteClassification: classification,
  bags: [
    { id: 1, wasteBagCode: 'A', wasteStatus: 'X', weightInKgs: 1500, createdAt: d, entityId: 2, entityName: 'RS', wasteStatusUpdatedAt: d, logHistory: [{ status: 's', action: 'a', date: d }] },
    { id: 2, wasteBagCode: 'B', wasteStatus: 'X', weightInKgs: null, createdAt: d, entityId: 2, entityName: 'RS', wasteStatusUpdatedAt: null },
  ],
  partnership: {
    transport: { providerId: 3, providerName: 'T', operators: [{ id: 'o1', name: 'Op', roleId: 1, roleName: 'Driver', roleType: 'x' }] },
    treatment: { providerId: 8, providerName: 'TP', operators: [] },
  },
});

test('mapTransportGroupToSpeedResponse maps bags, tons, and partnership sides', () => {
  const r = mapTransportGroupToSpeedResponse(group(), false);
  assert.equal(r.kode_grup_pengangkutan, 'G-1');
  assert.equal(r.daftar_kantong_limbah[0].berat_ton, 1.5);
  assert.equal(r.daftar_kantong_limbah[1].berat_ton, null);
  assert.ok(!('riwayat_log' in r.daftar_kantong_limbah[0]));
  assert.equal(r.mitra.pengangkutan.id_pengangkut, 3);
  assert.equal(r.mitra.pengolahan.id_pihak_ketiga, 8);
  assert.deepEqual(r.mitra.pengangkutan.daftar_operator, [{ id_operator: 'o1', nama: 'Op', id_peran: 1, nama_peran: 'Driver', tipe_peran: 'x' }]);
  const withLog = mapTransportGroupToSpeedResponse(group(), true);
  assert.equal(withLog.daftar_kantong_limbah[0].riwayat_log?.length, 1);
  assert.deepEqual(withLog.daftar_kantong_limbah[1].riwayat_log, []);
});

test('mapEntityToSpeedResponse converts ids to numbers and defaults missing values to null', () => {
  const r = mapEntityToSpeedResponse({ id: 1, name: 'RS', province_id: '32', regency_id: '3201', sub_district_id: '5', district_name: 'Dist', tag: 'T1' } as any);
  assert.equal(r.provinsi.id, 32);
  assert.equal(r.kabupaten_kota.id, 3201);
  assert.deepEqual(r.kecamatan, { id: 5, nama: 'Dist' });
  assert.equal(r.kategori, 'T1');
  assert.equal(r.nib, null);
  assert.equal(r.lintang, null);
  const empty = mapEntityToSpeedResponse({ id: 1, name: 'RS' } as any);
  assert.deepEqual(empty.provinsi, { id: null, nama: null });
  assert.equal(empty.jenis_entitas.id, null);
});

test('GetAllSpeedWaste applies pagination defaults and maps rows', async () => {
  const repo = fake({ getAllWaste: async () => ({ data: [waste()], pagination: { total: 1 } }) });
  const res = await new GetAllSpeedWaste(repo).execute({ entityId: 4 } as any);
  const arg: any = callsOf(repo, 'getAllWaste')[0].args[0];
  assert.equal(arg.limit, 10);
  assert.equal(arg.page, 1);
  assert.equal(arg.entityId, 4);
  assert.equal(res.data[0].kode_kantong_limbah, 'WB-7');
  assert.deepEqual(res.pagination, { total: 1 });
  await rejects(new GetAllSpeedWaste(fake({ getAllWaste: async () => { throw new Error('db'); } })).execute({} as any), 'db');
});

test('GetSpeedWasteById returns null or detail with logs; wraps non-Error throws', async () => {
  assert.equal(await new GetSpeedWasteById(fake({ getWasteById: async () => null })).execute({ wasteBagCode: 'x' } as any), null);
  const r = await new GetSpeedWasteById(fake({ getWasteById: async () => waste() })).execute({ wasteBagCode: 'WB-7' } as any);
  assert.equal(r?.riwayat_log?.length, 1);
  await rejects(new GetSpeedWasteById(fake({ getWasteById: async () => { throw 'str'; } })).execute({} as any), 'str');
});

test('GetSpeedWasteAggregate forwards args', async () => {
  const repo = fake({ getAggregate: async () => ({ total: 3 }) });
  assert.deepEqual(await new GetSpeedWasteAggregate(repo).execute({ startDate: 's', endDate: 'e', entityId: 1, nib: 'n' } as any), { total: 3 });
  assert.deepEqual(callsOf(repo, 'getAggregate')[0].args, ['s', 'e', 1, 'n']);
});

test('GetSpeedEntityByNib and GetAllSpeedEntities', async () => {
  assert.equal(await new GetSpeedEntityByNib(fake({ getEntityByNib: async () => null })).execute({ nib: 'x' } as any), null);
  const r = await new GetSpeedEntityByNib(fake({ getEntityByNib: async () => ({ id: 1, name: 'A', nib: 'x' }) })).execute({ nib: 'x' } as any);
  assert.equal(r?.nama, 'A');
  const repo = fake({ getAllEntities: async () => ({ data: [{ id: 1, name: 'A' }], pagination: { total: 1 } }) });
  const all = await new GetAllSpeedEntities(repo).execute({ search: 's' } as any);
  assert.equal((callsOf(repo, 'getAllEntities')[0].args[0] as any).limit, 10);
  assert.equal(all.data[0].nama, 'A');
});

test('GetAllSpeedOperators maps to list response', async () => {
  const repo = fake({ getAllOperators: async () => [{ id: 'u', name: 'N', email: 'e@x' }] });
  assert.deepEqual(await new GetAllSpeedOperators(repo).execute({ entityId: 1, nib: 'n', role: 'r' } as any), [{ id_operator: 'u', nama: 'N', email: 'e@x' }]);
  assert.deepEqual(callsOf(repo, 'getAllOperators')[0].args[0], { entityId: 1, nib: 'n', role: 'r' });
});

test('GetAllSpeedTransportGroups defaults status to READY_FOR_TRANSPORT', async () => {
  const repo = fake({ getAllTransportGroups: async () => ({ data: [group()], pagination: { total: 1 } }) });
  const res = await new GetAllSpeedTransportGroups(repo).execute({} as any);
  assert.equal((callsOf(repo, 'getAllTransportGroups')[0].args[0] as any).wasteStatus, 'READY_FOR_TRANSPORT');
  assert.equal(res.data[0].id_grup_pengangkutan, 1);
});

test('GetSpeedTransportGroupByCode returns null or mapped group', async () => {
  assert.equal(await new GetSpeedTransportGroupByCode(fake({ getTransportGroupByCode: async () => null })).execute({ groupCode: 'x' } as any), null);
  const r = await new GetSpeedTransportGroupByCode(fake({ getTransportGroupByCode: async () => group() })).execute({ groupCode: 'G-1' } as any);
  assert.equal(r?.daftar_kantong_limbah[0].riwayat_log?.length, 1);
});

test('GetAllSpeedTreatmentProviders maps providers and locations', async () => {
  const repo = fake({ getAllTreatmentProviders: async () => ({ data: [{ id: 1, name: 'P', nib: null, locations: [{ id: 2, name: 'L', address: 'Jl' }] }], pagination: { total: 1 } }) });
  const res = await new GetAllSpeedTreatmentProviders(repo).execute({ keyword: 'k' } as any);
  assert.deepEqual(res.data[0], { id_pihak_ketiga: 1, nama: 'P', nib: null, lokasi: [{ id_lokasi_pengolahan: 2, nama: 'L', alamat: 'Jl' }] });
  assert.equal((callsOf(repo, 'getAllTreatmentProviders')[0].args[0] as any).page, 1);
});

test('Handover use cases pass through error strings and wrap bag codes', async () => {
  const t = new HandoverSpeedTransportWaste(fake({ handoverToTransporter: async () => ['A', 'B'] }));
  assert.deepEqual(await t.execute({ groupCodes: ['g'] } as any), { kode_kantong_limbah: ['A', 'B'], status_limbah: 'IN_TRANSIT' });
  assert.equal(await new HandoverSpeedTransportWaste(fake({ handoverToTransporter: async () => 'NOT_FOUND' })).execute({} as any), 'NOT_FOUND');
  const tr = new HandoverSpeedTreatmentWaste(fake({ handoverToTreatment: async () => ['A'] }));
  assert.deepEqual(await tr.execute({} as any), { kode_kantong_limbah: ['A'], status_limbah: 'HANDOVER_TO_TREATMENT' });
  assert.equal(await new HandoverSpeedTreatmentWaste(fake({ handoverToTreatment: async () => 'ERR' })).execute({} as any), 'ERR');
  await rejects(new HandoverSpeedTreatmentWaste(fake({ handoverToTreatment: async () => { throw new Error('x'); } })).execute({} as any), 'x');
});
