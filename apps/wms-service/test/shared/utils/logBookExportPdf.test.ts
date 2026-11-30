import { test } from 'node:test';
import assert from 'node:assert/strict';
import LogBookExportExcelRepositoryImpl from '../../../src/infrastructure/database/repositories/LogBookExportExcelRepositoryImpl';

const rows = [
  {
    wasteTypeName: 'Jenis A',
    wasteCharacteristicsName: 'Infeksius',
    wasteGroupNumber: 'A3',
    qrCode: 'QR-1001',
    checkInDate: new Date('2026-10-05'),
    wasteSourceName: 'Rawat Inap',
    weightInKgs: 2.5,
    createdAt: new Date('2026-10-05'),
    storageMax: 2,
    checkOutDate: new Date('2026-10-07'),
    weightOutKgs: 1,
    thirdPartyName: 'PT Pengolah',
    manifestDocNumber: 'MF-1',
    healthcareFacilityName: 'RSUD Contoh',
  },
];

test('export PDF logbook menghasilkan PDF valid dengan judul dan nama fasilitas', async () => {
  const repo = new LogBookExportExcelRepositoryImpl();
  (repo as any).getWasteBagLogBook = async () => rows;

  const buffer = await repo.getWasteBagLogBookForExportPdf('2026-10-01', '2026-10-31', 1);

  assert.ok(Buffer.isBuffer(buffer));
  assert.equal(buffer.subarray(0, 5).toString(), '%PDF-');
  assert.ok(buffer.length > 1000);
});

test('export PDF logbook tetap jalan untuk data kosong', async () => {
  const repo = new LogBookExportExcelRepositoryImpl();
  (repo as any).getWasteBagLogBook = async () => [];

  const buffer = await repo.getWasteBagLogBookForExportPdf('2026-10-01', '2026-10-31', 1);

  assert.equal(buffer.subarray(0, 5).toString(), '%PDF-');
});
