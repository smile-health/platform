import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { fake, callsOf, silenceConsole } from '../../helpers/stubs';
import ExportDashboardMonitoringUseCase from '../../../src/application/use-cases/wastebag-monitoring-dashboard/ExportDashboardMonitoring';
import GetDisposalByIdUseCase from '../../../src/application/use-cases/bast-disposal/GetDisposalById';

silenceConsole();

// ExcelJS row.values is 1-based (sparse index 0).
const rowValues = (ws: ExcelJS.Worksheet, n: number) => (ws.getRow(n).values as unknown[]).slice(1);

test('ExportDashboardMonitoring: satu sheet per grafik, filter diteruskan, total dihitung', async () => {
  const repo = fake({
    getWasteGroupSummaryChart: async () => ({
      total: 3,
      data: [
        { labelType: 'B3', label: 'Infeksius', value: 1 },
        { labelType: 'B3', label: 'Tajam', value: 2 },
      ],
    }),
    getWasteCharacteristicsSummaryChart: async () => [{ label: 'Padat', value: 4.5 }],
    getMonthlyWasteBagSummaryChart: async () => [],
    getProvinceWasteBagSummaryChart: async () => [{ label: 'DKI', value: 10 }],
    getRegencyWasteBagSummaryChart: async () => [{ label: 'Jakarta Pusat', value: 10 }],
  });
  const filters = { startDate: '2026-11-01', endDate: '2026-11-30', provinceId: 31, isBags: true };
  const buffer = await new ExportDashboardMonitoringUseCase(repo).execute(filters, 'id');

  assert.deepEqual(callsOf(repo, 'getWasteGroupSummaryChart')[0].args, [
    '2026-11-01', '2026-11-30', 31, undefined, undefined, undefined, undefined, undefined, undefined, true, 'id',
  ]);
  assert.equal(callsOf(repo, 'getMonthlyWasteBagSummaryChart')[0].args.length, 10);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as any);
  assert.deepEqual(
    wb.worksheets.map((ws) => ws.name),
    ['Kelompok Limbah', 'Karakteristik Limbah', 'Bulanan', 'Provinsi', 'Kabupaten Kota'],
  );
  const group = wb.getWorksheet('Kelompok Limbah')!;
  assert.equal(group.getCell('A1').value, 'Timbulan per Kelompok Limbah (Kantong)');
  assert.deepEqual(rowValues(group, 4), ['No', 'Jenis', 'Kelompok Limbah', 'Kantong']);
  assert.deepEqual(rowValues(group, 6), [2, 'B3', 'Tajam', 2]);
  assert.deepEqual(rowValues(group, 7), ['', '', 'Total', 3]);
  const monthly = wb.getWorksheet('Bulanan')!;
  assert.deepEqual(rowValues(monthly, 5), ['', 'Total', 0]);
});

test('ExportDashboardMonitoring: label bahasa Inggris dan satuan KG', async () => {
  const repo = fake({
    getWasteGroupSummaryChart: async () => undefined,
    getWasteCharacteristicsSummaryChart: async () => [],
    getMonthlyWasteBagSummaryChart: async () => [],
    getProvinceWasteBagSummaryChart: async () => [],
    getRegencyWasteBagSummaryChart: async () => [],
  });
  const buffer = await new ExportDashboardMonitoringUseCase(repo).execute({}, 'en');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as any);
  assert.equal(wb.worksheets[0].name, 'Waste Group');
  assert.equal(wb.worksheets[0].getCell('A1').value, 'Waste Bag by Waste Group (KG)');
});

test('GetDisposalById: id tidak valid -> null tanpa query; scope entitas diteruskan', async () => {
  const repo = fake({ getDisposalById: async (id: number) => (id === 5 ? { id: 5, bastNo: 'B-1', disposalItems: [] } : null) });
  const useCase = new GetDisposalByIdUseCase(repo);
  assert.equal(await useCase.execute(Number('abc')), null);
  assert.equal(callsOf(repo, 'getDisposalById').length, 0);
  assert.deepEqual(await useCase.execute(5, 12), { id: 5, bastNo: 'B-1', disposalItems: [] });
  assert.deepEqual(callsOf(repo, 'getDisposalById')[0].args, [5, 12]);
  assert.equal(await useCase.execute(6), null);
});
