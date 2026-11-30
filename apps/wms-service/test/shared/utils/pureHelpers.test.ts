import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDistance, validateRadius, isValidCoordinate } from '../../../src/shared/utils/geoUtils';
import { mask } from '../../../src/shared/utils/mask';
import { maskSensitiveFields } from '../../../src/shared/utils/auditLogMask';
import { formatTitleCase, formatDate, uniqueById, getBFFWasteBagStorageDate, getWasteSourceName } from '../../../src/shared/utils/formating';
import { setCache, getCache, deleteCache, clearCache, hasCache, getCacheKeys, cleanupCache } from '../../../src/shared/utils/cache';
import { handleAnalisisProcessCount as proc } from '../../../src/shared/utils/countProsessEvent';
import { buildWasteSourceLabelSQL } from '../../../src/shared/utils/buildWasteSourceLabelSQL';
import {
  buildPartnershipLookupKey, buildPartnershipLookupsFromBags, mergePartnershipData,
} from '../../../src/shared/utils/partnershipMerge';

test('geoUtils: haversine Jakarta-Bandung ~ 116 km, jarak nol, radius dan koordinat valid', () => {
  const d = calculateDistance(-6.2088, 106.8456, -6.9175, 107.6191);
  assert.ok(d > 110 && d < 125, String(d));
  assert.equal(calculateDistance(1, 2, 1, 2), 0);
  assert.equal(validateRadius(-6.2088, 106.8456, -6.9175, 107.6191, 200), true);
  assert.equal(validateRadius(-6.2088, 106.8456, -6.9175, 107.6191, 50), false);
  assert.equal(isValidCoordinate(90, 180), true);
  assert.equal(isValidCoordinate(-90.1, 0), false);
  assert.equal(isValidCoordinate(0, 180.5), false);
});

test('mask: string pendek tidak diubah, sisanya menyisakan 1/4 di tiap ujung', () => {
  assert.equal(mask('ab'), 'ab');
  assert.equal(mask('abc'), 'a*c');
  assert.equal(mask('12345678'), '12****78');
  assert.equal(mask(null as any), '');
});

test('maskSensitiveFields: kunci sensitif bertingkat disamarkan, Date jadi ISO, kedalaman dibatasi', () => {
  const out: any = maskSensitiveFields({
    name: 'Budi', email: 'budi@example.com', nested: { password: 'rahasia123', ok: 1, list: [{ phone: '08123456789' }] },
    when: new Date('2026-01-02T03:04:05.000Z'), nik: { a: ['1234567890'], d: new Date('2026-01-02T03:04:05.000Z') },
    nothing: null, undef: undefined, fcm_token: null,
  });
  assert.equal(out.name, 'Budi');
  assert.equal(out.email, mask('budi@example.com'));
  assert.notEqual(out.email, 'budi@example.com');
  assert.equal(out.nested.password, mask('rahasia123'));
  assert.equal(out.nested.ok, 1);
  assert.equal(out.nested.list[0].phone, mask('08123456789'));
  assert.equal(out.when, '2026-01-02T03:04:05.000Z');
  assert.deepEqual(out.nik.a, [mask('1234567890')]);
  assert.equal(out.nik.d, mask('2026-01-02T03:04:05.000Z'));
  assert.equal(out.nothing, null);
  assert.equal(out.fcm_token, null);
  assert.equal(maskSensitiveFields('plain'), 'plain');
  let deep: any = { token: 'x'.repeat(8) };
  for (let i = 0; i < 12; i++) deep = { a: deep };
  assert.ok(JSON.stringify(maskSensitiveFields(deep)).includes('xxxxxxxx'), 'lewat batas kedalaman dibiarkan');
});

test('formating: title case, formatDate, uniqueById, nama sumber limbah', () => {
  assert.equal(formatTitleCase('IN_TEMPORARY_STORAGE'), 'In Temporary Storage');
  assert.equal(formatDate(new Date(2026, 0, 5, 3, 4, 9)), '2026-01-05 03:04:09');
  assert.deepEqual(uniqueById([{ id: 1, v: 'a' }, { id: 2, v: 'b' }, { id: 1, v: 'c' }]), [{ id: 1, v: 'a' }, { id: 2, v: 'b' }]);
  assert.equal(getWasteSourceName({ sourceType: 'EXTERNAL', externalHealthcareFacilityName: 'RS X' } as any), 'RS X');
  assert.equal(getWasteSourceName({ sourceType: 'EXTERNAL' } as any), 'Unknown External Source');
  assert.equal(getWasteSourceName({ sourceType: 'INTERNAL', internalSourceName: 'IGD' } as any), 'IGD');
  assert.equal(getWasteSourceName({ sourceType: 'INTERNAL' } as any), 'Unknown Internal Source');
  assert.equal(getWasteSourceName({ sourceType: 'INTERNAL_TREATMENT', internalTreatmentName: 'PYROLYSIS' } as any), 'PYROLYSIS');
  assert.equal(getWasteSourceName({ sourceType: 'INTERNAL_TREATMENT' } as any), 'Unknown Internal Treatment');
  assert.equal(getWasteSourceName({ sourceType: 'OTHER' } as any), 'Unknown Source');
  assert.equal(getWasteSourceName(undefined), 'Unknown Source');
});

test('getBFFWasteBagStorageDate: tanggal salah -> undefined, masa depan vs kedaluwarsa', () => {
  assert.equal(getBFFWasteBagStorageDate(undefined), undefined);
  assert.equal(getBFFWasteBagStorageDate('bukan tanggal'), undefined);
  const future = new Date(Date.now() + 2 * 86_400_000 + 3 * 3_600_000 + 60_000).toISOString();
  const f = getBFFWasteBagStorageDate(future)!;
  assert.equal(f.timestamp, future);
  assert.equal(f.difference.isExpired, false);
  assert.equal(f.difference.days, 2);
  assert.equal(f.difference.hours, 3);
  const past = getBFFWasteBagStorageDate(new Date(Date.now() - 86_400_000).toISOString())!;
  assert.equal(past.difference.isExpired, true);
  assert.ok(past.difference.milliseconds < 0);
});

test('cache TTL: set/get/has/delete/clear/keys dan cleanup entri kedaluwarsa', (t) => {
  clearCache();
  const now = Date.now();
  t.mock.method(Date, 'now', () => now);
  setCache('a', { id: 1 } as any, 1);
  setCache('b', { id: 2 } as any);
  assert.deepEqual(getCache('a'), { id: 1 });
  assert.equal(hasCache('b'), true);
  assert.deepEqual(getCacheKeys().sort(), ['a', 'b']);
  assert.equal(getCache('zzz'), undefined);
  t.mock.method(Date, 'now', () => now + 2 * 60_000);
  assert.equal(getCache('a'), undefined, 'a kedaluwarsa dan dihapus');
  assert.deepEqual(getCacheKeys(), ['b']);
  assert.equal(cleanupCache(), 0);
  t.mock.method(Date, 'now', () => now + 6 * 60_000);
  assert.equal(cleanupCache(), 1);
  setCache('c', { id: 3 } as any);
  deleteCache('c');
  assert.equal(hasCache('c'), false);
  setCache('d', { id: 4 } as any);
  clearCache();
  assert.deepEqual(getCacheKeys(), []);
});

test('handleAnalisisProcessCount: tahapan proses per kombinasi disposal / treatment', () => {
  assert.deepEqual(proc('X', 'INTERNAL_LANDFILL,PYROLYSIS', false), ['IN_TEMPORARY_STORAGE', 'INCINERATED', 'INTERNAL_LANDFILLED']);
  assert.deepEqual(proc('X', 'INTERNAL_LANDFILL', false), ['IN_TEMPORARY_STORAGE', 'INTERNAL_LANDFILLED']);
  assert.deepEqual(proc('SPECIALIZED_TREATMENT_PROVIDER', null), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'COLLECTED']);
  assert.deepEqual(proc('TRANSPORTER_GOVERNMENT', ' '), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'DISPOSED']);
  assert.deepEqual(proc('TRANSPORTER_GOVERNMENT_WASTE_BANK'), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'DISPOSED']);
  assert.deepEqual(proc('TRANSPORTER_RECYCLER', 'DISINFECTION'), ['IN_TEMPORARY_STORAGE', 'STERILISED', 'IN_TRANSIT', 'RECYCLED']);
  assert.deepEqual(proc('TRANSPORTER_LANDFILL', 'PYROLYSIS', true, 'g1'), ['IN_TEMPORARY_STORAGE', 'INCINERATED', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'LANDFILLED']);
  assert.deepEqual(proc('TRANSPORTER_LANDFILL', 'PYROLYSIS', false), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'LANDFILLED']);
  assert.deepEqual(proc('TRANSPORTER_RECYCLER', undefined, true, 'g'), ['IN_TEMPORARY_STORAGE', 'STERILISED', 'IN_TRANSIT', 'RECYCLED']);
  assert.deepEqual(proc('GOVERNMENT_WASTE_TRANSPORT', 'X'), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'DISPOSED']);
  assert.deepEqual(proc('TRANSPORTER_TREATMENT'), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'LANDFILLED']);
  assert.deepEqual(proc('TRANSPORTER_TREATMENT', 'PYROLYSIS', true, 'g'), ['IN_TEMPORARY_STORAGE', 'INCINERATED', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'LANDFILLED']);
  assert.deepEqual(proc('TRANSPORTER_TREATMENT', 'DISINFECTION', true, 'g'), ['IN_TEMPORARY_STORAGE', 'STERILISED', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'RECYCLED']);
  assert.deepEqual(proc('TRANSPORTER_TREATMENT', 'PYROLYSIS', false), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'LANDFILLED']);
  assert.deepEqual(proc('TRANSPORTER_TREATMENT', 'DISINFECTION', false), ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'READY_FOR_TREATMENT', 'RECYCLED']);
  assert.equal(proc('TIDAK_DIKENAL', 'X', true), undefined);
  assert.equal(proc(), undefined);
});

test('buildWasteSourceLabelSQL: label per bahasa masuk ke ekspresi CASE', () => {
  const id = buildWasteSourceLabelSQL();
  assert.match(id.caseSourceType, /'Eksternal'/);
  assert.match(id.caseWasteSourceName, /Insinerasi\/Pirolisis/);
  assert.match(id.caseSourceType, /AS sourceType/);
  const en = buildWasteSourceLabelSQL('en');
  assert.match(en.caseSourceType, /'External'/);
  assert.match(en.caseSourceType, /'Internal Treatment'/);
  assert.match(en.caseWasteSourceName, /Sterilization\/Disinfection/);
  assert.match(en.caseWasteSourceName, /AS wasteSourceName/);
});

test('partnershipMerge: kunci lookup, dedupe lookup dari bag, merge entry resolved', () => {
  assert.equal(buildPartnershipLookupKey({ healthcareFacilityId: 1, wasteClassificationId: 2 }), '1-2--');
  assert.equal(buildPartnershipLookupKey({ healthcareFacilityId: 1, wasteClassificationId: 2, transporterId: 3, thirdPartyId: 4 }), '1-2-3-4');
  const bags = [
    { healthcareFacilityId: 1, wasteClassificationId: 2, transporterId: 3 },
    null,
    { healthcareFacilityId: 1, wasteClassificationId: 2, transporterId: 3, extra: 'x' },
    { healthcareFacilityId: 1, wasteClassificationId: 5 },
  ];
  assert.deepEqual(buildPartnershipLookupsFromBags(bags).map(buildPartnershipLookupKey), ['1-2-3-', '1-5--']);
  assert.deepEqual(buildPartnershipLookupsFromBags(undefined as any), []);

  const mk = (tp: number | undefined, ops: string[], tr = 9, trOps: string[] = []) => ({
    transportPartnership: { providerId: tp, providerName: `T${tp}`, partnershipOperatorsTransport: ops.map((id) => ({ id, operatorName: id, role: null })) },
    treatmentPartnership: { providerId: tr, providerName: `R${tr}`, partnershipOperatorsTreatment: trOps.map((id) => ({ id, operatorName: id, role: null })) },
  });
  assert.equal(mergePartnershipData([]), null);
  assert.equal(mergePartnershipData([null, undefined, mk(undefined, ['a']), mk(1, [], null as any)]), null);
  const merged = mergePartnershipData([mk(undefined, ['z']), mk(1, ['a', 'b'], 7, ['x']), mk(2, ['b', 'c'], 8, ['x', 'y'])])!;
  assert.equal(merged.transportPartnership.providerId, 1);
  assert.equal(merged.treatmentPartnership.providerId, 7);
  assert.deepEqual(merged.transportPartnership.partnershipOperatorsTransport.map((o) => o.id), ['a', 'b', 'c']);
  assert.deepEqual(merged.treatmentPartnership.partnershipOperatorsTreatment.map((o) => o.id), ['x', 'y']);
});
