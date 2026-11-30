import { test } from 'node:test';
import assert from 'node:assert/strict';
import GetSimrsDailyTransactionsUseCase from '../../../src/application/use-cases/simrs/GetSimrsDailyTransactions';
import { fake, callsOf } from '../../helpers/stubs';

const dto: any = { fasyankesCode: 'F-1', startDate: '2026-01-01', endDate: '2026-01-31' };
const row = (o: any = {}): any => ({
  date: '2026-01-01', wasteTypeId: 1, wasteTypeName: 'Infectious', wasteGroupId: 2, wasteGroupName: 'Sharps',
  wasteCharacteristicId: 3, wasteCharacteristicName: 'Needles', wasteCode: 'B1', wasteSourceId: 4, wasteSourceName: 'ICU',
  wasteSourceType: 'ROOM', totalTransactions: 2, totalWeight: 1.2345, ...o,
});

test('super admin: unknown fasyankes code -> FASYANKES_NOT_FOUND', async () => {
  const repo = fake({ findHealthcareFacilityByCode: async () => null });
  const uc = new GetSimrsDailyTransactionsUseCase(repo);
  assert.equal(await uc.execute({ role: 'super_admin' } as any, dto), 'FASYANKES_NOT_FOUND');
  assert.equal(callsOf(repo, 'getDailyAggregate').length, 0);
});

test('non manager/sanitarian roles are forbidden', async () => {
  const uc = new GetSimrsDailyTransactionsUseCase(fake());
  assert.equal(await uc.execute({ role: 'admin' } as any, dto), 'FORBIDDEN_ROLE');
  assert.equal(await uc.execute({ role: 'operator' } as any, dto), 'FORBIDDEN_ROLE');
});

test('manager/sanitarian must belong to the requested healthcare facility', async () => {
  const uc = new GetSimrsDailyTransactionsUseCase(fake());
  const mk = (o: any) => ({ role: 'manager', isHealthcareFacility: true, entityCode: 'F-1', entityId: 5, ...o }) as any;
  assert.equal(await uc.execute(mk({ isHealthcareFacility: false }), dto), 'FORBIDDEN_FASYANKES');
  assert.equal(await uc.execute(mk({ entityCode: undefined }), dto), 'FORBIDDEN_FASYANKES');
  assert.equal(await uc.execute(mk({ entityCode: 'OTHER' }), dto), 'FORBIDDEN_FASYANKES');
});

test('manager scoped to own entity id, empty result gives zero totals', async () => {
  const repo = fake({ getDailyAggregate: async () => [] });
  const uc = new GetSimrsDailyTransactionsUseCase(repo);
  const res: any = await uc.execute({ role: 'sanitarian', isHealthcareFacility: true, entityCode: 'F-1', entityId: 5 } as any, dto);
  assert.deepEqual(callsOf(repo, 'getDailyAggregate')[0].args, [5, '2026-01-01', '2026-01-31']);
  assert.deepEqual(res, {
    fasyankes_code: 'F-1', weight_unit: 'kg',
    summary: { start_date: '2026-01-01', end_date: '2026-01-31', total_transactions: 0, total_weight: 0, total_weight_ton: 0 },
    days: [],
  });
});

test('super admin: rows are rolled up day > type > group > characteristic > source with rounded sums', async () => {
  const repo = fake({
    findHealthcareFacilityByCode: async () => ({ id: 77 }),
    getDailyAggregate: async () => [
      row(),
      row({ wasteSourceId: 5, wasteSourceName: 'ER', wasteCode: 'A0', totalTransactions: 1, totalWeight: 2 }),
      row({ wasteCharacteristicId: 9, wasteCharacteristicName: 'Glass', wasteCode: null, wasteSourceId: 4, totalTransactions: 3, totalWeight: 10 }),
      row({ wasteGroupId: null, wasteGroupName: null, wasteCharacteristicId: null, wasteCharacteristicName: null, wasteCode: 'Z', totalTransactions: 1, totalWeight: 0.5 }),
      row({ date: '2026-01-02', wasteTypeId: 8, wasteTypeName: 'General', totalTransactions: 4, totalWeight: 1000 }),
    ],
  });
  const uc = new GetSimrsDailyTransactionsUseCase(repo);
  const res: any = await uc.execute({ role: 'x', isSuperAdmin: true } as any, dto);
  assert.equal(callsOf(repo, 'getDailyAggregate')[0].args[0], 77);
  assert.equal(res.days.length, 2);
  const d1 = res.days[0];
  assert.equal(d1.total_transactions, 2 + 1 + 3 + 1);
  assert.equal(d1.total_weight, 1.235 + 2 + 10 + 0.5);
  assert.equal(d1.waste_types.length, 1);
  const groups = d1.waste_types[0].waste_groups;
  assert.equal(groups.length, 2); // Sharps + null group
  const needles = groups[0].waste_characteristics[0];
  assert.equal(needles.waste_code, 'A0, B1'); // merged and sorted
  assert.equal(needles.waste_sources.length, 2);
  assert.equal(needles.total_weight, 3.235);
  assert.equal(needles.total_weight_ton, 0.003235);
  assert.equal(groups[0].waste_characteristics[1].waste_code, null);
  assert.equal(groups[1].id, null);
  assert.equal(res.days[1].total_weight_ton, 1);
  assert.equal(res.summary.total_transactions, 7 + 4);
  assert.equal(res.summary.total_weight, 13.735 + 1000);
});
