import * as Excel from 'exceljs';
import { sequelize } from '../db.connection';
import { QueryTypes } from 'sequelize';
import ExportExcelRepository from '../../../domain/repositories/WasteTrackingExportExcelRepository';
import { buildWasteSourceLabelSQL } from '../../../shared/utils/buildWasteSourceLabelSQL';
import { isOnlyAdmin } from '../../../shared/utils/role';
import { WASTE_STATUS } from '../../../shared/utils/dictionary';

export default class WasteTrackingExportExcelRepositoryImpl implements ExportExcelRepository {
  async getWasteCharacteristicsSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer> {
    const [data] = await Promise.all([
      this.fetchWasteCharacteristicsSummary(
        startDate,
        endDate,
        provinceId,
        regencyId,
        healthcareFacilityId,
      ),
    ]);

    // ------------------ Excel ------------------
    const wb = new Excel.Workbook();
    wb.creator = 'WMS';
    wb.created = new Date();
    const ws = wb.addWorksheet('WasteSummary');

    ws.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'healthcareFacilityName', header: 'Fasyankes', width: 25 },
      { key: 'wasteTypeName', header: 'Jenis', width: 22 },
      { key: 'wasteGroupName', header: 'Kelompok', width: 16 },
      { key: 'wasteCharacteristicsName', header: 'Karakteristik', width: 20 },
      { key: 'wasteStatus', header: 'Tindak Lanjut', width: 20 },
      { key: 'totalWeightInKgs', header: 'Total Berat (Kg)', width: 18 },
      { key: 'avgWeightPerDay', header: 'Rata-rata berat per hari', width: 18 },
      { key: 'totalWasteBag', header: 'Jumlah kantong', width: 15 },
      {
        key: 'avgWasteBagPerDay',
        header: 'Jumlah Rata-rata kantong per hari (Kantong)',
        width: 18,
      },
    ];

    // ------------------ Border Style ------------------
    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    const lastCol = ws.columns.length;

    // ------------------ Helper Merge & Center ------------------
    const mergeAndCenter = (row: number, colStart: number, colEnd: number, value: string) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true };
    };

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    // ------------------ Judul 3 Baris ------------------
    const name = data?.[0]?.healthcareFacilityName;
    const facility = (healthcareFacilityId && name ? name : '').toUpperCase();

    mergeAndCenter(1, 1, lastCol, 'Ringkasan per Karakteristik Limbah');
    mergeAndCenter(2, 1, lastCol, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    // ------------------ Header ------------------
    const headerRow = ws.addRow(ws.columns.map((c) => c.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    // ------------------ Data Rows ------------------
    const startRowCharacteristics = 5;
    let mergeStartRow = startRowCharacteristics;
    let lastHealthcareFacility = '';
    console.log(data[0]);
    data.forEach((item, idx) => {
      const currentExcelRow = idx + startRowCharacteristics;
      const healthcareFacilityName =
        item.healthcareFacilityName !== lastHealthcareFacility ? item.healthcareFacilityName : '';
      const row = ws.addRow({
        no: idx + 1,
        healthcareFacilityName,
        wasteTypeName: item.wasteTypeName,
        wasteGroupName: item.wasteGroupName,
        wasteCharacteristicsName: item.wasteCharacteristicsName,
        wasteStatus: WASTE_STATUS[item.wasteStatus] || item.wasteStatus,
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
        avgWeightPerDay: Number(item.avgWeightPerDay) || 0,
        totalWasteBag: Number(item.totalWasteBag) || 0,
        avgWasteBagPerDay: Number(item.avgWasteBagPerDay) || 0,
      });

      row.eachCell((cell, col) => {
        cell.border = borderThin;

        if (col === 1) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if ([7, 8, 10].includes(col)) {
          cell.numFmt = '#,##0.00';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 7) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if ([3, 4, 5, 6].includes(col)) {
          cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        } else {
          cell.alignment = { horizontal: 'right', vertical: 'middle', wrapText: true };
        }
        if (col === 2) cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
      });

      // merge previous group when facility changes
      if (lastHealthcareFacility && item.healthcareFacilityName !== lastHealthcareFacility) {
        const mergeEndRow = currentExcelRow - 1;

        // merge only if more than 1 row
        if (mergeStartRow < mergeEndRow) {
          ws.mergeCells(`B${mergeStartRow}:B${mergeEndRow}`);
        }

        mergeStartRow = currentExcelRow;
      }

      lastHealthcareFacility = item.healthcareFacilityName;
    });
    // merge last group
    const lastRowCharacteristic = data.length + startRowCharacteristics - 1;

    if (mergeStartRow < lastRowCharacteristic) {
      ws.mergeCells(`B${mergeStartRow}:B${lastRowCharacteristic}`);
    }

    // ------------------ Total Row ------------------
    const firstDataRow = headerRow.number + 1;
    const lastDataRow = ws.lastRow?.number || headerRow.number;
    const totalRow = ws.addRow([]);
    const totalRowNum = totalRow.number;

    ws.mergeCells(totalRowNum, 1, totalRowNum, 5);
    const jumlahCell = ws.getCell(totalRowNum, 1);
    jumlahCell.value = 'Jumlah';
    jumlahCell.alignment = { horizontal: 'right', vertical: 'middle' };
    jumlahCell.font = { bold: true };

    ws.getCell(totalRowNum, 7).value = { formula: `SUM(G${firstDataRow}:G${lastDataRow})` };
    ws.getCell(totalRowNum, 8).value = { formula: `SUM(H${firstDataRow}:H${lastDataRow})` };
    ws.getCell(totalRowNum, 9).value = { formula: `SUM(I${firstDataRow}:I${lastDataRow})` };
    ws.getCell(totalRowNum, 10).value = { formula: `SUM(J${firstDataRow}:J${lastDataRow})` };

    [7, 8, 10].forEach((c) => {
      const cell = ws.getCell(totalRowNum, c);
      cell.numFmt = '#,##0.00';
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
      cell.font = { bold: true };
    });

    const totalBagCell = ws.getCell(totalRowNum, 7);
    totalBagCell.numFmt = '#,##0';
    totalBagCell.alignment = { horizontal: 'right', vertical: 'middle' };
    totalBagCell.font = { bold: true };

    for (let c = 1; c <= lastCol; c++) {
      ws.getCell(totalRowNum, c).border = borderThin;
    }

    // ------------------ Output Buffer ------------------
    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out as ArrayBuffer);
  }

  async getWasteRecordCharacteristicsSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer> {
    const [data] = await Promise.all([
      this.fetchWasteRecordCharacteristicsSummary(
        startDate,
        endDate,
        provinceId,
        regencyId,
        healthcareFacilityId,
      ),
    ]);

    // ------------------ Excel ------------------
    const wb = new Excel.Workbook();
    wb.creator = 'WMS';
    wb.created = new Date();
    const ws = wb.addWorksheet('WasteRecordSummary');

    ws.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'wasteTypeName', header: 'Jenis', width: 22 },
      { key: 'wasteGroupName', header: 'Kelompok', width: 16 },
      { key: 'wasteCharacteristicsName', header: 'Karakteristik', width: 20 },
      { key: 'totalWeightInKgs', header: 'Total Berat (Kg)', width: 18 },
      { key: 'avgWeightPerDay', header: 'Rata-rata berat per hari', width: 18 },
      { key: 'totalWasteBag', header: 'Jumlah kantong', width: 15 },
      {
        key: 'avgWasteBagPerDay',
        header: 'Jumlah Rata-rata kantong per hari (Kantong)',
        width: 18,
      },
    ];

    // ------------------ Border Style ------------------
    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    const lastCol = ws.columns.length;

    // ------------------ Helper Merge & Center ------------------
    const mergeAndCenter = (row: number, colStart: number, colEnd: number, value: string) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true };
    };

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    // ------------------ Judul 3 Baris ------------------
    const name = data?.[0]?.healthcareFacilityName;
    const facility = (healthcareFacilityId && name ? name : '').toUpperCase();
    mergeAndCenter(1, 1, lastCol, 'Penimbangan Awal - Ringkasan per Karakteristik Limbah');
    mergeAndCenter(2, 1, lastCol, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    // ------------------ Header ------------------
    const headerRow = ws.addRow(ws.columns.map((c) => c.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    // ------------------ Data Rows ------------------
    data.forEach((item, idx) => {
      const row = ws.addRow({
        no: idx + 1,
        wasteTypeName: item.wasteTypeName,
        wasteGroupName: item.wasteGroupName,
        wasteCharacteristicsName: item.wasteCharacteristicsName,
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
        avgWeightPerDay: Number(item.avgWeightPerDay) || 0,
        totalWasteBag: Number(item.totalWasteBag) || 0,
        avgWasteBagPerDay: Number(item.avgWasteBagPerDay) || 0,
      });

      row.eachCell((cell, col) => {
        cell.border = borderThin;

        if (col === 1) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if ([5, 6, 8].includes(col)) {
          cell.numFmt = '#,##0.00';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 7) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        }
      });
    });

    // ------------------ Total Row ------------------
    const firstDataRow = headerRow.number + 1;
    const lastDataRow = ws.lastRow?.number || headerRow.number;
    const totalRow = ws.addRow([]);
    const totalRowNum = totalRow.number;

    ws.mergeCells(totalRowNum, 1, totalRowNum, 4);
    const jumlahCell = ws.getCell(totalRowNum, 1);
    jumlahCell.value = 'Jumlah';
    jumlahCell.alignment = { horizontal: 'right', vertical: 'middle' };
    jumlahCell.font = { bold: true };

    ws.getCell(totalRowNum, 5).value = { formula: `SUM(E${firstDataRow}:E${lastDataRow})` };
    ws.getCell(totalRowNum, 6).value = { formula: `SUM(F${firstDataRow}:F${lastDataRow})` };
    ws.getCell(totalRowNum, 7).value = { formula: `SUM(G${firstDataRow}:G${lastDataRow})` };
    ws.getCell(totalRowNum, 8).value = { formula: `SUM(H${firstDataRow}:H${lastDataRow})` };

    [5, 6, 8].forEach((c) => {
      const cell = ws.getCell(totalRowNum, c);
      cell.numFmt = '#,##0.00';
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
      cell.font = { bold: true };
    });

    const totalBagCell = ws.getCell(totalRowNum, 7);
    totalBagCell.numFmt = '#,##0';
    totalBagCell.alignment = { horizontal: 'right', vertical: 'middle' };
    totalBagCell.font = { bold: true };

    for (let c = 1; c <= lastCol; c++) {
      ws.getCell(totalRowNum, c).border = borderThin;
    }

    // ------------------ Output Buffer ------------------
    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out as ArrayBuffer);
  }

  async getWasteSourceSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer> {
    const [data] = await Promise.all([
      this.fetchWasteSourceSummary(startDate, endDate, provinceId, regencyId, healthcareFacilityId),
    ]);

    // ------------------ Excel ------------------
    const wb = new Excel.Workbook();
    wb.creator = 'WMS';
    wb.created = new Date();
    const ws = wb.addWorksheet('WasteSourceSummary');

    ws.columns = [
      { key: 'no', header: 'No', width: 5 }, // A
      { key: 'sourceType', header: 'Tipe Sumber Limbah', width: 22 }, // B
      { key: 'wasteSourceName', header: 'Nama Sumber Limbah', width: 30 }, // C
      { key: 'totalWasteBag', header: 'Total Kantong Limbah', width: 15 }, // D
      { key: 'totalWeightInKgs', header: 'Total Berat (Kg)', width: 18 }, // E
    ];

    // ------------------ Border Style ------------------
    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    const lastCol = ws.columns.length;

    // ------------------ Helper Merge & Center ------------------
    const mergeAndCenter = (row: number, colStart: number, colEnd: number, value: string) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true };
    };

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    // ------------------ Judul 3 Baris ------------------
    const name = data?.[0]?.healthcareFacilityName;
    const facility = (healthcareFacilityId && name ? name : '').toUpperCase();
    mergeAndCenter(1, 1, lastCol, 'Ringkasan per Sumber Limbah');
    mergeAndCenter(2, 1, lastCol, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    // ------------------ Header ------------------
    const headerRow = ws.addRow(ws.columns.map((c) => c.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    // ------------------ Data Rows ------------------
    data.forEach((item, idx) => {
      const row = ws.addRow({
        no: idx + 1,
        sourceType: item.sourceType,
        wasteSourceName: item.wasteSourceName,
        totalWasteBag: Number(item.totalWasteBag) || 0,
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
      });

      row.eachCell((cell, col) => {
        cell.border = borderThin;

        if (col === 1) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if (col === 4) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 5) {
          cell.numFmt = '#,##0.00';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        }
      });
    });

    // ------------------ Total Row ------------------
    const firstDataRow = headerRow.number + 1;
    const lastDataRow = ws.lastRow?.number || headerRow.number;

    const totalRow = ws.addRow([]);
    const totalRowNum = totalRow.number;

    ws.mergeCells(totalRowNum, 1, totalRowNum, 3);
    const jumlahCell = ws.getCell(totalRowNum, 1);
    jumlahCell.value = 'Jumlah';
    jumlahCell.alignment = { horizontal: 'right', vertical: 'middle' };
    jumlahCell.font = { bold: true };

    ws.getCell(totalRowNum, 4).value = { formula: `SUM(D${firstDataRow}:D${lastDataRow})` };
    ws.getCell(totalRowNum, 5).value = { formula: `SUM(E${firstDataRow}:E${lastDataRow})` };

    ws.getCell(totalRowNum, 4).numFmt = '#,##0';
    ws.getCell(totalRowNum, 5).numFmt = '#,##0.00';

    for (let c = 1; c <= lastCol; c++) {
      const cell = ws.getCell(totalRowNum, c);
      cell.border = borderThin;
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
    }

    // ------------------ Output Buffer ------------------
    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out as ArrayBuffer);
  }

  async getWasteBagExportForExcel(
    output: NodeJS.WritableStream,
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    search?: string,
    wasteTypeId?: number,
    wasteGroupId?: number,
    wasteCharacteristicsId?: number,
  ): Promise<void> {
    // Everything that can realistically fail happens here, before the first byte is written, so
    // the controller can still turn a failure into a normal error response.
    console.time('fetch waste bag export');
    const rows = await this.fetchWasteBags(
      startDate,
      endDate,
      provinceId,
      regencyId,
      healthcareFacilityId,
      search,
      wasteTypeId,
      wasteGroupId,
      wasteCharacteristicsId,
    );
    console.timeEnd('fetch waste bag export');

    // ------------------ Excel ------------------
    console.time('stream waste bag workbook');
    // Streaming writer (Archiver-backed) rather than Workbook + writeBuffer(): bytes reach the
    // client as rows are written, which keeps time-to-first-byte — the thing Cloudflare's origin
    // timeout actually measures — small no matter how long the whole export takes.
    const wb = new Excel.stream.xlsx.WorkbookWriter({
      stream: output,
      useStyles: true,
      useSharedStrings: false,
      zip: { zlib: { level: 1 } },
      creator: 'WMS',
      created: new Date(),
    } as any);

    // views must be passed here: the streaming worksheet exposes it read-only.
    const ws = wb.addWorksheet('Timbulan per Kantong Limbah', {
      properties: { tabColor: { argb: 'FFEEEEEE' } },
      views: [{ state: 'frozen', ySplit: 4 }],
    });

    // ------------------ Columns ------------------
    ws.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'qrCode', header: 'Kode Kantong Limbah', width: 22 },
      { key: 'wasteCode', header: 'Kode Limbah', width: 16 },
      { key: 'wasteTypeName', header: 'Jenis Limbah', width: 22 },
      { key: 'wasteGroupName', header: 'Kelompok Limbah', width: 22 },
      { key: 'wasteCharacteristicsName', header: 'Karakteristik Limbah', width: 24 },
      { key: 'wasteSource', header: 'Sumber Limbah', width: 28 },
      { key: 'transporterName', header: 'Pengangkut', width: 22 },
      { key: 'thirdPartyName', header: 'Pengolah Limbah', width: 22 },
      { key: 'checkInDate', header: 'Tanggal Masuk', width: 20 },
      { key: 'storageMax', header: 'Maksimal Penyimpanan (Hari)', width: 22 },
      { key: 'weightInKgs', header: 'Berat Masuk (Kg)', width: 16 },
      { key: 'firstName', header: 'Nama Operator', width: 22 },
      { key: 'wasteStatus', header: 'Status', width: 16 },
    ];

    const lastCol = ws.columns.length;

    // ------------------ Border Style ------------------
    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    // ------------------ Helper Functions ------------------
    const toColLetter = (n: number): string => {
      let s = '';
      while (n > 0) {
        const m = (n - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    };

    const colIndexByKey = (key: string) => ws.columns.findIndex((c: any) => c.key === key) + 1;

    // Same look the per-cell `row.eachCell` block used to build, but as one shared style object per
    // (column, value kind) instead of a fresh one per cell — see buildSharedColumnStyles.
    const numFmtByColumnKey: Record<string, string> = {
      no: '#,##0',
      storageMax: '#,##0',
      weightInKgs: '#,##0.00',
      checkInDate: 'yyyy-mm-dd hh:mm',
    };
    const rightAlignedColumnKeys = new Set(['storageMax', 'weightInKgs']);
    const noWrapColumnKeys = new Set(['no', 'storageMax', 'weightInKgs', 'checkInDate']);
    const sharedStyles = buildSharedColumnStyles(lastCol, (colNumber) => {
      const key = (ws.columns[colNumber - 1] as any)?.key as string;
      return {
        border: borderThin,
        numFmt: numFmtByColumnKey[key],
        alignment: {
          horizontal: rightAlignedColumnKeys.has(key) ? 'right' : 'center',
          vertical: 'middle',
          ...(noWrapColumnKeys.has(key) ? {} : { wrapText: true }),
        },
      };
    });

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    const mergeAndCenter = (row: number, colStart: number, colEnd: number, value: string) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true };
    };

    // ------------------ Judul 3 Baris ------------------
    const facility = (rows?.[0]?.healthcareFacilityName ?? '').toUpperCase();

    mergeAndCenter(1, 1, lastCol, 'Timbulan per Kantong Limbah');
    mergeAndCenter(2, 1, lastCol, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    // ------------------ Header ------------------
    const headerRow = ws.addRow(ws.columns.map((c: any) => c.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    ws.autoFilter = {
      from: { row: headerRow.number, column: 1 },
      to: { row: headerRow.number, column: lastCol },
    };

    // ------------------ Data Rows ------------------
    const toExcelDate = (v: any) => (v ? new Date(v) : null);

    // Commit each row so it is written out and released instead of being held until the end. Safe
    // here because nothing merges across these rows and the total row below derives its range from
    // rows.length rather than reading back the last row.
    const YIELD_EVERY_ROWS = 1000;
    for (let idx = 0; idx < rows.length; idx++) {
      const item = rows[idx];
      const row = ws.addRow({
        no: idx + 1,
        qrCode: item.qrCode,
        wasteCode: item.wasteCode || '-',
        wasteTypeName: item.wasteTypeName,
        wasteGroupName: item.wasteGroupName,
        wasteCharacteristicsName: item.wasteCharacteristicsName,
        wasteSource: item.wasteSource,
        transporterName: item.transporterName || '-',
        thirdPartyName: item.thirdPartyName || '-',
        checkInDate: toExcelDate(item.checkInDate),
        storageMax: item.storageMax != null ? Number(item.storageMax) : '-',
        weightInKgs: Number(item.weightInKgs) || 0,
        firstName: item.firstName || '-',
        wasteStatus: item.wasteStatus,
      });

      // Deliberately not applySharedColumnStyles: that one styles every column, whereas the
      // eachCell loop this replaces skipped null cells (an empty Tanggal Masuk was left
      // unstyled, so its border was missing). Skipping them here too keeps the produced file
      // byte-identical to the buffered version this replaces.
      for (let colNumber = 1; colNumber <= lastCol; colNumber++) {
        const cell = row.getCell(colNumber);
        if (cell.type === Excel.ValueType.Null) continue;
        cell.style = sharedStyles[colNumber - 1][cellValueKind(cell.value)];
      }
      row.commit();

      // Yield periodically: the loop is otherwise one long synchronous block, so the archiver
      // could never compress and flush what has been committed, and nothing would reach the
      // client until the very end — which is exactly the stall this streaming rewrite exists
      // to avoid.
      if ((idx + 1) % YIELD_EVERY_ROWS === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }

    // ------------------ Total Row ------------------
    const firstDataRow = headerRow.number + 1;
    const lastDataRow = rows.length ? headerRow.number + rows.length : headerRow.number;
    const totalRow = ws.addRow([]);
    const totalRowNum = totalRow.number;

    const totalLabelCell = ws.getCell(totalRowNum, 1);
    totalLabelCell.value = 'TOTAL';
    totalLabelCell.font = { bold: true };
    totalLabelCell.alignment = { horizontal: 'left', vertical: 'middle' };

    // SUM untuk kolom berat masuk
    const sumKey = 'weightInKgs';
    const ci = colIndexByKey(sumKey);
    const sumCell = ws.getCell(totalRowNum, ci);

    if (rows.length) {
      const letter = toColLetter(ci);
      sumCell.value = { formula: `SUM(${letter}${firstDataRow}:${letter}${lastDataRow})` };
    } else {
      sumCell.value = 0;
    }

    sumCell.numFmt = '#,##0.00';
    sumCell.font = { bold: true };
    sumCell.alignment = { horizontal: 'right', vertical: 'middle' };

    // Border baris total
    for (let c = 1; c <= lastCol; c++) {
      ws.getCell(totalRowNum, c).border = borderThin;
    }

    // ------------------ Output ------------------
    // Finishes the archive and, via the pipe, ends the response stream.
    ws.commit();
    await wb.commit();
    console.timeEnd('stream waste bag workbook');
  }

  async getWasteGroupExportForExcel(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer> {
    // ------------------ SQL ------------------
    const wbAlias = 'wb_agg';

    const whereClauses: string[] = [];
    const replacements: Record<string, any> = {
      startDate: `${startDate} 00:00:00`,
      endDate: `${endDate} 23:59:59`,
    };

    if (provinceId) {
      whereClauses.push(`${wbAlias}.province_id = :provinceId`);
      replacements.provinceId = provinceId;
    }
    if (regencyId) {
      whereClauses.push(`${wbAlias}.regency_id = :regencyId`);
      replacements.regencyId = regencyId;
    }
    if (healthcareFacilityId) {
      whereClauses.push(`${wbAlias}.healthcare_facility_id = :healthcareFacilityId`);
      replacements.healthcareFacilityId = healthcareFacilityId;
    }

    const andFilters = whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : '';

    const sql = `
        WITH filtered_data AS (
            SELECT
                wrg.id                                   AS wasteGroupId,
                wrg.group_id                             AS wasteGroupNumber,
                wrg.total_bags_count                     AS totalBagsCount,
                wrg.total_weight_in_kgs                  AS totalWeightInKgs,
                wrg.transporter_operator_id              AS transporterOperatorId,
                pv.vehicle_number                        AS vehicleNumber,
                wrg.transporter_id                       AS providerId,
                wrg.updated_at                           AS pickupTime,
                CASE WHEN ${wbAlias}.disposal_method = 'TRANSPORTER_TREATMENT' THEN wrg.updated_at ELSE NULL END AS processTime,
                CASE WHEN ${wbAlias}.disposal_method = 'TRANSPORTER_LANDFILL'  THEN wrg.updated_at ELSE NULL END AS landfillTime,
                CASE WHEN ${wbAlias}.disposal_method = 'TRANSPORTER_RECYCLER'  THEN wrg.updated_at ELSE NULL END AS recycleTime,
                ${wbAlias}.healthcare_facility_name      AS healthcareFacilityName,
                ${wbAlias}.transporter_name              AS thirdPartyName,
                ${wbAlias}.healthcare_facility_id        AS healthcareFacilityId,
                ${wbAlias}.disposal_method               AS disposalMethod,
                ${wbAlias}.province_id                   AS provinceId,
                ${wbAlias}.regency_id                    AS regencyId,
                ${wbAlias}.province_name                 AS provinceName,
                ${wbAlias}.regency_name                  AS regencyName,
                us.firstname AS firstName
            FROM waste_transportation_external_group wrg
            LEFT JOIN partner_vehicle pv
                ON pv.id = wrg.transporter_vehicle_id
            LEFT JOIN waste_treatment_external_group wtrg
                ON wtrg.group_id = wrg.group_id
            LEFT JOIN users us ON us.user_uuid = wrg.transporter_operator_id
            JOIN (
                SELECT
                    wb.waste_transportation_external_group_id AS group_id,
                    MIN(wb.healthcare_facility_id)            AS healthcare_facility_id,
                    MIN(wb.healthcare_facility_name)          AS healthcare_facility_name,
                    MIN(wb.transporter_name)                  AS transporter_name,
                    MIN(wb.province_id)                       AS province_id,
                    MIN(wb.regency_id)                        AS regency_id,
                    MIN(wb.province_name)                     AS province_name,
                    MIN(wb.regency_name)                      AS regency_name,
                    MIN(wc.disposal_method)                   AS disposal_method
                FROM waste_bag wb
                JOIN waste_classification wc ON wc.id = wb.waste_classification_id
                WHERE wb.waste_transportation_external_group_id IS NOT NULL
                    AND wb.deleted_at IS NULL
                    AND wc.deleted_at IS NULL
                GROUP BY wb.waste_transportation_external_group_id
            ) ${wbAlias}
                ON ${wbAlias}.group_id = wrg.id
            WHERE CONVERT_TZ(wrg.updated_at, '+00:00', '+07:00') BETWEEN :startDate AND :endDate
            AND wrg.deleted_at IS NULL
            AND (pv.id IS NULL OR pv.deleted_at IS NULL)
            AND (wtrg.id IS NULL OR wtrg.deleted_at IS NULL)
            AND (us.user_uuid IS NULL OR us.deleted_at IS NULL)
            ${andFilters}
        )
        SELECT * FROM filtered_data
        ORDER BY pickupTime ASC
    `;

    const rows = (await sequelize.query(sql, {
      replacements,
      type: QueryTypes.SELECT,
    })) as Array<Record<string, any>>;

    // ------------------ Excel ------------------
    const wb = new Excel.Workbook();
    wb.creator = 'WMS';
    wb.created = new Date();

    const ws = wb.addWorksheet('Pelacakan Limbah Keluar', {
      properties: { tabColor: { argb: 'FFEEEEEE' } },
    });

    ws.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'wasteGroupNumber', header: 'Nomor Kelompok Limbah', width: 18 },
      { key: 'totalWeightInKgs', header: 'Berat Limbah (Kg)', width: 16 },
      { key: 'thirdPartyName', header: 'Pihak Ketiga', width: 26 },
      { key: 'firstName', header: 'Petugas Pengangkut', width: 20 },
      { key: 'vehicleNumber', header: 'Nomor Plat Kendaraan', width: 18 },
      { key: 'pickupTime', header: 'Waktu Diangkut', width: 22 },
      { key: 'processTime', header: 'Waktu Diolah', width: 18 },
      { key: 'landfillTime', header: 'Waktu Ditimbus', width: 18 },
      { key: 'recycleTime', header: 'Waktu Diangkut Pemanfaat', width: 22 },
    ];

    const borderThin = { style: 'thin' as const, color: { argb: 'FF000000' } };

    // ------------------ Helper ------------------
    const toColLetter = (n: number) => {
      let s = '';
      while (n > 0) {
        const m = (n - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    };
    const colIndexByKey = (key: string) => ws.columns.findIndex((c: any) => c.key === key) + 1;

    function mergeAndCenter(row: number, startCol: number, endCol: number, value: string) {
      ws.mergeCells(row, startCol, row, endCol);
      const cell = ws.getCell(row, startCol);
      cell.value = value;
      cell.font = { bold: true, size: row === 1 ? 14 : 12 };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    }

    function fmtIdLong(date: string) {
      return new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    }

    const lastCol = ws.columns.length;
    const name = rows?.[0]?.healthcareFacilityName;
    const facility = (healthcareFacilityId && name ? name : '').toUpperCase();

    // ------------------ Header Utama (3 Baris) ------------------
    mergeAndCenter(1, 1, lastCol, 'Pelacakan Limbah Keluar');
    mergeAndCenter(2, 1, lastCol, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    // ------------------ Header Tabel ------------------
    const headerRow = ws.addRow(ws.columns.map((c: any) => c.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = {
        top: borderThin,
        left: borderThin,
        right: borderThin,
        bottom: borderThin,
      };
    });
    ws.views = [{ state: 'frozen', ySplit: 4 }];
    ws.autoFilter = {
      from: { row: headerRow.number, column: 1 },
      to: { row: headerRow.number, column: ws.columns.length },
    };

    // ------------------ Data Rows ------------------
    const toExcelDate = (v: any) => (v ? new Date(v) : null);

    rows.forEach((item, idx) => {
      const row = ws.addRow({
        no: idx + 1,
        wasteGroupNumber: item.wasteGroupNumber || '-',
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
        thirdPartyName: item.thirdPartyName || '-',
        firstName: item.firstName || '-',
        vehicleNumber: item.vehicleNumber || '-',
        pickupTime: toExcelDate(item.pickupTime) || '-',
        processTime: toExcelDate(item.processTime) || '-',
        landfillTime: toExcelDate(item.landfillTime) || '-',
        recycleTime: toExcelDate(item.recycleTime) || '-',
      });

      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: borderThin,
          left: borderThin,
          right: borderThin,
          bottom: borderThin,
        };
        const key = (ws.columns[colNumber - 1] as any)?.key as string;

        if (key === 'no') {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if (key === 'totalWeightInKgs') {
          cell.numFmt = '#,##0.00';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (['pickupTime', 'processTime', 'landfillTime', 'recycleTime'].includes(key)) {
          cell.numFmt = 'yyyy-mm-dd hh:mm';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        }
      });
    });

    // ------------------ Jika Data Kosong: Buat Baris Kosong dengan Border ------------------
    let firstDataRow = headerRow.number + 1;
    let lastDataRow = headerRow.number + rows.length;

    if (rows.length === 0) {
      const emptyRow = ws.addRow({
        no: '',
        wasteGroupNumber: '',
        totalWeightInKgs: '',
        thirdPartyName: '',
        firstName: '',
        vehicleNumber: '',
        pickupTime: '',
        processTime: '',
        landfillTime: '',
        recycleTime: '',
      });

      emptyRow.eachCell((cell) => {
        cell.border = {
          top: borderThin,
          left: borderThin,
          right: borderThin,
          bottom: borderThin,
        };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });

      lastDataRow = emptyRow.number;
    }

    // ------------------ Total Baris ------------------
    const totalRow = ws.addRow([]);
    const totalRowNum = totalRow.number;

    ws.getCell(totalRowNum, 1).value = 'TOTAL';
    ws.getCell(totalRowNum, 1).font = { bold: true };
    ws.getCell(totalRowNum, 1).alignment = { horizontal: 'left', vertical: 'middle' };

    const sumKeys = ['totalWeightInKgs'] as const;
    for (const key of sumKeys) {
      const ci = colIndexByKey(key);
      const cell = ws.getCell(totalRowNum, ci);
      if (rows.length) {
        const letter = toColLetter(ci);
        cell.value = { formula: `SUM(${letter}${firstDataRow}:${letter}${lastDataRow})` };
      } else {
        cell.value = 0;
      }
      cell.numFmt = '#,##0.00';
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
    }

    for (let c = 1; c <= ws.columns.length; c++) {
      ws.getCell(totalRowNum, c).border = {
        top: borderThin,
        left: borderThin,
        right: borderThin,
        bottom: borderThin,
      };
    }

    // ------------------ Output ------------------
    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out as ArrayBuffer);
  }

  async getWasteExternalForExport(
    startDate?: string,
    endDate?: string,
    provinceId?: number,
    regencyId?: number,
    entityId?: number,
    search?: string,
  ): Promise<Buffer> {
    const whereClauses: string[] = [
      'wrg.deleted_at IS NULL',
      'wb.deleted_at IS NULL',
      'wc.deleted_at IS NULL',
      'wt.deleted_at IS NULL',
      'wg.deleted_at IS NULL',
      'wch.deleted_at IS NULL',
      '(pv.id IS NULL OR pv.deleted_at IS NULL)',
      '(wtrg.id IS NULL OR wtrg.deleted_at IS NULL)',
      '(us.user_uuid IS NULL OR us.deleted_at IS NULL)',
    ];
    // Mirrors whereClauses but scoped to the wbs subquery's own wrg2/wb2 aliases, so the
    // FIND_IN_SET join only has to run over the same waste_bag rows the outer query will
    // actually keep, instead of the entire table. Same replacements are reused (same values).
    const subScopeClauses: string[] = [];
    const replacements: any = {};

    // ---------- FILTER ----------
    if (search) {
      whereClauses.push(`wrg.group_id = :search`);
      subScopeClauses.push(`wrg2.group_id = :search`);
      replacements.search = search;
    }

    if (startDate && endDate) {
      whereClauses.push(
        `CONVERT_TZ(wrg.created_at, '+00:00', '+07:00') BETWEEN :startDate AND :endDate`,
      );
      subScopeClauses.push(
        `CONVERT_TZ(wrg2.created_at, '+00:00', '+07:00') BETWEEN :startDate AND :endDate`,
      );
      replacements.startDate = `${startDate} 00:00:00`;
      replacements.endDate = `${endDate} 23:59:59`;
    }

    if (entityId) {
      whereClauses.push(`wb.healthcare_facility_id = :entityId`);
      subScopeClauses.push(`wb2.healthcare_facility_id = :entityId`);
      replacements.entityId = entityId;
    }

    if (provinceId) {
      whereClauses.push(`wb.province_id = :provinceId`);
      subScopeClauses.push(`wb2.province_id = :provinceId`);
      replacements.provinceId = provinceId;
    }

    if (regencyId) {
      whereClauses.push(`wb.regency_id = :regencyId`);
      subScopeClauses.push(`wb2.regency_id = :regencyId`);
      replacements.regencyId = regencyId;
    }

    whereClauses.push(`wrg.transportation_status = 'IN_TRANSIT'`);
    subScopeClauses.push(`wrg2.transportation_status = 'IN_TRANSIT'`);
    const whereSQL = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const subScopeSQL = subScopeClauses.length ? `WHERE ${subScopeClauses.join(' AND ')}` : '';

    // ---------- QUERY ----------
    const query = `
        SELECT
            wbs.waste_bag_qr_code_id AS wasteBagQrCodeIdIn,
            wbs.wasteTypeName,
            wbs.wasteGroupName,
            wbs.wasteCharacteristicsName,
            wbs.weight_in_kgs AS weightInKgs,
            wbs.group_id,
            wbs.total_weight_in_kgs,
            wb.waste_bag_qr_code_id,
            wt.name AS wasteTypeExName,
            wg.name AS wasteGroupExName,
            wch.name AS wasteCharacteristicsExName,
            wb.weight_in_kgs,
            wrg.group_id AS wasteGroupEx,
            wrg.total_weight_in_kgs AS totalWeightInKgs,
            wb.transporter_name AS thirdPartyName,
            us.firstname AS operatorName,
            pv.vehicle_number AS vehicleNumber,
            wrg.updated_at AS pickupTime,
            CASE WHEN wc.disposal_method = 'TRANSPORTER_TREATMENT'
                THEN DATE_FORMAT(CONVERT_TZ(wtrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS processTime,
            CASE WHEN wc.disposal_method = 'TRANSPORTER_LANDFILL'
                THEN DATE_FORMAT(CONVERT_TZ(wtrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS landfillTime,
            CASE WHEN wc.disposal_method = 'TRANSPORTER_RECYCLER'
                THEN DATE_FORMAT(CONVERT_TZ(wrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS recycleTime,
            CASE WHEN wc.disposal_method = 'SPECIALIZED_TREATMENT_PROVIDER'
                THEN DATE_FORMAT(CONVERT_TZ(wrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS specialTime,
            CASE WHEN wc.disposal_method = 'TRANSPORTER_GOVERNMENT'
                THEN DATE_FORMAT(CONVERT_TZ(wrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS govermentTime,
            CASE WHEN wc.disposal_method = 'TRANSPORTER_GOVERNMENT_WASTE_BANK'
                THEN DATE_FORMAT(CONVERT_TZ(wtrg.updated_at, '+00:00', '+07:00'), '%Y-%m-%d %H:%i:%s')
                ELSE NULL END AS wasteBankTime,
            wb.healthcare_facility_name AS healthcareFacilityName
        FROM waste_transportation_external_group wrg
        LEFT JOIN partner_vehicle pv ON pv.id = wrg.transporter_vehicle_id
        LEFT JOIN waste_treatment_external_group wtrg ON wtrg.group_id = wrg.group_id
        LEFT JOIN users us ON us.user_uuid = wrg.transporter_operator_id
        JOIN waste_bag wb ON wb.waste_transportation_external_group_id = wrg.id
        JOIN waste_classification wc ON wc.id = wb.waste_classification_id
        JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
        JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
        JOIN waste_hierarchy wch ON wch.id = wc.waste_characteristics_id
        LEFT JOIN (
            SELECT
                wtg.id AS wtgId,
                wtg.total_weight_in_kgs,
                wb.id,
                waste_bag_qr_code_id,
                wt.name AS wasteTypeName,
                wg.name AS wasteGroupName,
                wch.name AS wasteCharacteristicsName,
                wb.weight_in_kgs,
                wtg.group_id
            FROM waste_bag wb
            JOIN waste_classification wc ON wc.id = wb.waste_classification_id
            JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
            JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
            JOIN waste_hierarchy wch ON wch.id = wc.waste_characteristics_id
            JOIN waste_treatment_group wtg ON FIND_IN_SET(wtg.id, wb.waste_group_ids) > 0
            WHERE wb.waste_group_ids IS NOT NULL
                AND wb.deleted_at IS NULL
                AND wc.deleted_at IS NULL
                AND wt.deleted_at IS NULL
                AND wg.deleted_at IS NULL
                AND wch.deleted_at IS NULL
                AND wtg.deleted_at IS NULL
              AND wb.id IN (
                SELECT wb2.id
                FROM waste_bag wb2
                JOIN waste_transportation_external_group wrg2
                    ON wrg2.id = wb2.waste_transportation_external_group_id
                ${subScopeSQL}
              )
        ) wbs ON wbs.id = wb.id
        ${whereSQL}
    `;

    const data: any[] = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    // ---------- HAPUS healthcareFacilityName dari kolom cetak ----------
    const cleanedData = data.map(({ healthcareFacilityName, ...rest }) => rest);

    // ---------- EXCEL ----------
    const wb = new Excel.Workbook();
    const ws = wb.addWorksheet('Limbah Keluar');
    wb.creator = 'WMS';
    wb.created = new Date();

    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };

    const mergeAndCenter = (row: number, colStart: number, colEnd: number, text: string) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = text;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true, size: 12 };
    };

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    if (cleanedData.length === 0) {
      ws.addRow(['Tidak ada data']);
    } else {
      const headers = [
        'No',
        'Kode Kantong Limbah',
        'Tipe Limbah',
        'Grup Limbah',
        'Karakteristik Limbah',
        'Berat Kantong Limbah',
        'Kode Group Pengolahan Internal',
        'Berat Grup Pengolahan Internal',
        'Kode Kantong Hasil Pengolahan',
        'Tipe Limbah',
        'Grup Limbah',
        'Karakteristik Limbah',
        'Berat Kantong Limbah',
        'Kode Group Pengolahan Eksternal',
        'Berat Grup Pengolahan Eksternal',
        'Pihak Ketiga',
        'Petugas Pengangkut',
        'Nomor Plat Kendaraan',
        'Waktu Diangkut',
        'Waktu Diolah',
        'Waktu Ditimbus',
        'Waktu Diangkut Pemanfaat',
        'Waktu Diangkut Pengangkut Khusus',
        'Waktu Diangkut Pengangkut Limbah Lokal',
        'Waktu Diterima Bank Sampah',
      ];

      const keys = Object.keys(cleanedData[0]);
      const lastCol = headers.length;

      const facility = (data?.[0]?.healthcareFacilityName ?? '').toUpperCase();
      mergeAndCenter(1, 1, lastCol, 'Pelacakan Limbah Keluar');
      mergeAndCenter(2, 1, lastCol, `Nama Fasilitas: ${facility || '—'}`);
      if (startDate && endDate)
        mergeAndCenter(3, 1, lastCol, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

      // ---------- Header ----------
      const headerRow = ws.addRow(headers);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });

      // ---------- Data ----------
      cleanedData.forEach((rowObj, index) => {
        const rowValues = [
          index + 1, // nomor urut
          ...keys.map((k) => {
            const val = rowObj[k];
            if (val === null || val === undefined || val === '') {
              return typeof cleanedData[0][k] === 'number' ? 0 : '-';
            }
            return val;
          }),
        ];

        const row = ws.addRow(rowValues);
        row.eachCell((cell) => {
          cell.border = borderThin;
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        });
      });

      // ---------- Total Row ----------
      const numericCols = keys
        .map((key, idx) => (typeof cleanedData[0][key] === 'number' ? idx + 2 : null)) // +2 karena ada kolom No
        .filter((v) => v !== null) as number[];

      if (numericCols.length > 0) {
        const firstDataRow = headerRow.number + 1;
        const lastDataRow = ws.lastRow!.number;
        const totalRow = ws.addRow([]);

        totalRow.getCell(1).value = 'Jumlah Total';
        totalRow.getCell(1).font = { bold: true };
        totalRow.getCell(1).alignment = { horizontal: 'right' };

        numericCols.forEach((col) => {
          totalRow.getCell(col).value = {
            formula: `SUM(${ws.getColumn(col).letter}${firstDataRow}:${ws.getColumn(col).letter}${lastDataRow})`,
          };
          totalRow.getCell(col).numFmt = '#,##0.00';
          totalRow.getCell(col).font = { bold: true };
          totalRow.getCell(col).alignment = { horizontal: 'right' };
        });

        for (let c = 1; c <= lastCol; c++) {
          const cell = totalRow.getCell(c);
          if (cell) cell.border = borderThin;
        }
      }
    }

    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out as ArrayBuffer);
  }

  checkAllSheetWasteTrackingAll = (role: string, type: number) => {
    if (isOnlyAdmin(role) && type != 3) return false;
    return true;
  };

  async exportWasteTrackingAllSheetsExcel(
    output: NodeJS.WritableStream,
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    role: string = 'admin',
    type: number = 1,
  ): Promise<void> {
    const isAllTable = this.checkAllSheetWasteTrackingAll(role, type);
    // Everything that can realistically fail happens here, before the first byte is written, so
    // the controller can still turn a failure into a normal error response.
    console.time('fetch all data');
    const [characteristics, sources, wasteBags] = await Promise.all([
      this.fetchWasteCharacteristicsSummary(
        startDate,
        endDate,
        provinceId,
        regencyId,
        healthcareFacilityId,
      ),
      !isAllTable
        ? []
        : this.fetchWasteSourceSummary(
            startDate,
            endDate,
            provinceId,
            regencyId,
            healthcareFacilityId,
          ),
      !isAllTable
        ? []
        : this.fetchWasteBags(startDate, endDate, provinceId, regencyId, healthcareFacilityId),
    ]);
    console.timeEnd('fetch all data');

    console.time('stream workbook');
    // Streaming writer (Archiver-backed) rather than Workbook + writeBuffer(): bytes reach the
    // client as sheets are written, which keeps time-to-first-byte — the thing Cloudflare's
    // origin timeout actually measures — small no matter how long the whole export takes. It also
    // avoids holding every sheet's XML in memory as one giant string.
    const workbook = new Excel.stream.xlsx.WorkbookWriter({
      stream: output,
      useStyles: true,
      useSharedStrings: false,
      zip: { zlib: { level: 1 } },
      creator: 'WMS',
      created: new Date(),
    } as any);

    // ------------------ Shared Styles & Helpers ------------------
    const borderThin: Partial<Excel.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    const fmtIdLong = (date: string) =>
      new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

    const mergeAndCenter = (
      ws: Excel.Worksheet,
      row: number,
      colStart: number,
      colEnd: number,
      value: string,
    ) => {
      ws.mergeCells(row, colStart, row, colEnd);
      const cell = ws.getCell(row, colStart);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { bold: true };
    };

    const facility = (
      (healthcareFacilityId &&
        (characteristics?.[0]?.healthcareFacilityName ||
          sources?.[0]?.healthcareFacilityName ||
          wasteBags?.[0]?.healthcareFacilityName)) ||
      ''
    ).toUpperCase();

    // =====================================================================
    // SHEET 1 - Ringkasan Karakteristik Limbah
    // =====================================================================
    // views must be passed here: the streaming worksheet exposes it read-only.
    const ws1 = workbook.addWorksheet('Ringkasan Karakteristik Limbah', {
      views: [{ state: 'frozen', ySplit: 4 }],
    });
    ws1.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'healthcareFacilityName', header: 'Fasyankes', width: 25 },
      { key: 'wasteTypeName', header: 'Jenis', width: 22 },
      { key: 'wasteGroupName', header: 'Kelompok', width: 16 },
      { key: 'wasteCharacteristicsName', header: 'Karakteristik', width: 20 },
      { key: 'wasteStatus', header: 'Tindak Lanjut', width: 20 },
      { key: 'totalWeightInKgs', header: 'Total Berat (Kg)', width: 18 },
      { key: 'avgWeightPerDay', header: 'Rata-rata berat per hari', width: 18 },
      { key: 'totalWasteBag', header: 'Jumlah kantong', width: 15 },
      {
        key: 'avgWasteBagPerDay',
        header: 'Jumlah Rata-rata kantong per hari (Kantong)',
        width: 22,
      },
    ];

    const lastCol1 = ws1.columns.length;
    const sharedStyles1 = buildSharedColumnStyles(lastCol1, (colNumber) => ({
      border: borderThin,
      numFmt: [7, 8, 10].includes(colNumber)
        ? '#,##0.00'
        : colNumber === 9
          ? '#,##0'
          : undefined,
      alignment: [2, 3, 4, 5, 6].includes(colNumber)
        ? { horizontal: 'left', vertical: 'middle', wrapText: true }
        : { horizontal: colNumber === 1 ? 'center' : 'right', vertical: 'middle', wrapText: true },
    }));

    mergeAndCenter(ws1, 1, 1, lastCol1, 'Ringkasan Karakteristik Limbah');
    mergeAndCenter(ws1, 2, 1, lastCol1, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(ws1, 3, 1, lastCol1, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    const headerRow1 = ws1.addRow(ws1.columns.map((c) => (c as any).header));
    headerRow1.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    const startRowCharacteristics = 5;
    let mergeStartRow = startRowCharacteristics;
    let lastHealthcareFacility = '';
    characteristics.forEach((item, idx) => {
      const currentExcelRow = idx + startRowCharacteristics;
      const healthcareFacilityName =
        item.healthcareFacilityName !== lastHealthcareFacility ? item.healthcareFacilityName : '';
      const row = ws1.addRow({
        no: idx + 1,
        healthcareFacilityName,
        wasteTypeName: item.wasteTypeName,
        wasteGroupName: item.wasteGroupName,
        wasteCharacteristicsName: item.wasteCharacteristicsName,
        wasteStatus: WASTE_STATUS[item.wasteStatus] || item.wasteStatus,
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
        avgWeightPerDay: Number(item.avgWeightPerDay) || 0,
        totalWasteBag: Number(item.totalWasteBag) || 0,
        avgWasteBagPerDay: Number(item.avgWasteBagPerDay) || 0,
      });
      applySharedColumnStyles(row, lastCol1, sharedStyles1);

      // merge previous group when facility changes
      if (lastHealthcareFacility && item.healthcareFacilityName !== lastHealthcareFacility) {
        const mergeEndRow = currentExcelRow - 1;

        // merge only if more than 1 row
        if (mergeStartRow < mergeEndRow) {
          ws1.mergeCells(`B${mergeStartRow}:B${mergeEndRow}`);
        }

        mergeStartRow = currentExcelRow;
      }

      lastHealthcareFacility = item.healthcareFacilityName;
    });
    // merge last group
    const lastRowCharacteristic = characteristics.length + startRowCharacteristics - 1;

    if (mergeStartRow < lastRowCharacteristic) {
      ws1.mergeCells(`B${mergeStartRow}:B${lastRowCharacteristic}`);
    }

    const firstDataRow1 = headerRow1.number + 1;
    const lastDataRow1 = ws1.lastRow?.number || headerRow1.number;
    const totalRow1 = ws1.addRow([]);
    const tr1 = totalRow1.number;
    ws1.mergeCells(tr1, 2, tr1, 6);
    ws1.getCell(tr1, 2).value = 'Jumlah';
    ws1.getCell(tr1, 2).font = { bold: true };
    ws1.getCell(tr1, 2).alignment = { horizontal: 'right', vertical: 'middle' };
    ws1.getCell(tr1, 7).value = { formula: `SUM(G${firstDataRow1}:G${lastDataRow1})` };
    ws1.getCell(tr1, 8).value = { formula: `SUM(H${firstDataRow1}:H${lastDataRow1})` };
    ws1.getCell(tr1, 9).value = { formula: `SUM(I${firstDataRow1}:I${lastDataRow1})` };
    ws1.getCell(tr1, 10).value = { formula: `SUM(J${firstDataRow1}:J${lastDataRow1})` };
    for (let c = 1; c <= lastCol1; c++) ws1.getCell(tr1, c).border = borderThin;

    // Each sheet is finished and committed before the next is created: the zip archiver drains
    // entries in creation order, so a sheet created early but committed late would force every
    // later sheet to pile up in memory instead of streaming out.
    ws1.commit();

    if (!isAllTable) {
      await workbook.commit();
      console.timeEnd('stream workbook');
      return;
    }

    // =====================================================================
    // SHEET 2 - Ringkasan Sumber Limbah
    // =====================================================================
    const ws2 = workbook.addWorksheet('Ringkasan per Sumber Limbah', {
      views: [{ state: 'frozen', ySplit: 4 }],
    });
    ws2.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'sourceType', header: 'Tipe Sumber Limbah', width: 22 },
      { key: 'wasteSourceName', header: 'Nama Sumber Limbah', width: 30 },
      { key: 'totalWasteBag', header: 'Total Kantong Limbah', width: 15 },
      { key: 'totalWeightInKgs', header: 'Total Berat (Kg)', width: 18 },
    ];

    const lastCol2 = ws2.columns.length;
    const sharedStyles2 = buildSharedColumnStyles(lastCol2, (colNumber) => ({
      border: borderThin,
      numFmt: colNumber >= 4 ? (colNumber === 5 ? '#,##0.00' : '#,##0') : undefined,
      alignment: { horizontal: colNumber <= 3 ? 'center' : 'right', vertical: 'middle' },
    }));
    mergeAndCenter(ws2, 1, 1, lastCol2, 'Ringkasan Sumber Limbah');
    mergeAndCenter(ws2, 2, 1, lastCol2, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(ws2, 3, 1, lastCol2, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    const headerRow2 = ws2.addRow(ws2.columns.map((c) => (c as any).header));
    headerRow2.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });

    sources.forEach((item, idx) => {
      const row = ws2.addRow({
        no: idx + 1,
        sourceType: item.sourceType,
        wasteSourceName: item.wasteSourceName,
        totalWasteBag: Number(item.totalWasteBag) || 0,
        totalWeightInKgs: Number(item.totalWeightInKgs) || 0,
      });
      applySharedColumnStyles(row, lastCol2, sharedStyles2);
    });

    const firstDataRow2 = headerRow2.number + 1;
    const lastDataRow2 = ws2.lastRow?.number || headerRow2.number;
    const totalRow2 = ws2.addRow([]);
    const tr2 = totalRow2.number;
    ws2.mergeCells(tr2, 1, tr2, 3);
    ws2.getCell(tr2, 1).value = 'Jumlah';
    ws2.getCell(tr2, 1).alignment = { horizontal: 'right', vertical: 'middle' };
    ws2.getCell(tr2, 1).font = { bold: true };
    ws2.getCell(tr2, 4).value = { formula: `SUM(D${firstDataRow2}:D${lastDataRow2})` };
    ws2.getCell(tr2, 5).value = { formula: `SUM(E${firstDataRow2}:E${lastDataRow2})` };
    for (let c = 1; c <= lastCol2; c++) ws2.getCell(tr2, c).border = borderThin;

    ws2.commit();

    // =====================================================================
    // SHEET 3 - Timbulan per Kantong Limbah
    // =====================================================================
    const ws3 = workbook.addWorksheet('Timbulan per Kantong Limbah', {
      views: [{ state: 'frozen', ySplit: 4 }],
    });
    ws3.columns = [
      { key: 'no', header: 'No', width: 5 },
      { key: 'qrCode', header: 'Kode Kantong Limbah', width: 22 },
      { key: 'wasteCode', header: 'Kode Limbah', width: 16 },
      { key: 'wasteTypeName', header: 'Jenis Limbah', width: 22 },
      { key: 'wasteGroupName', header: 'Kelompok Limbah', width: 22 },
      { key: 'wasteCharacteristicsName', header: 'Karakteristik Limbah', width: 24 },
      { key: 'wasteSource', header: 'Sumber Limbah', width: 28 },
      { key: 'transporterName', header: 'Pengangkut', width: 22 },
      { key: 'thirdPartyName', header: 'Pengolah Limbah', width: 22 },
      { key: 'checkInDate', header: 'Tanggal Masuk', width: 20 },
      { key: 'storageMax', header: 'Maksimal Penyimpanan (Hari)', width: 22 },
      { key: 'weightInKgs', header: 'Berat Masuk (Kg)', width: 16 },
      { key: 'firstName', header: 'Nama Operator', width: 22 },
      { key: 'wasteStatus', header: 'Status', width: 16 },
    ];
    const lastCol3 = ws3.columns.length;
    const numFmtByColumnKey3: Record<string, string> = {
      no: '#,##0',
      storageMax: '#,##0',
      weightInKgs: '#,##0.00',
      checkInDate: 'yyyy-mm-dd hh:mm',
    };
    const sharedStyles3 = buildSharedColumnStyles(lastCol3, (colNumber) => ({
      border: borderThin,
      numFmt: numFmtByColumnKey3[(ws3.columns[colNumber - 1] as any)?.key],
      alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    }));

    mergeAndCenter(ws3, 1, 1, lastCol3, 'Timbulan per Kantong Limbah');
    mergeAndCenter(ws3, 2, 1, lastCol3, `Nama Usaha / Kegiatan : ${facility || '—'}`);
    mergeAndCenter(ws3, 3, 1, lastCol3, `${fmtIdLong(startDate)} - ${fmtIdLong(endDate)}`);

    const headerRow3 = ws3.addRow(ws3.columns.map((c: any) => c.header));
    headerRow3.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = borderThin;
    });
    ws3.autoFilter = {
      from: { row: headerRow3.number, column: 1 },
      to: { row: headerRow3.number, column: lastCol3 },
    };

    const toExcelDate = (v: any) => (v ? new Date(v) : null);
    const toColLetter = (n: number) => {
      let s = '';
      while (n > 0) {
        const m = (n - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    };
    const colIndexByKey = (key: string) => ws3.columns.findIndex((c: any) => c.key === key) + 1;

    // The big sheet: commit each row so it is written out and released instead of being held
    // until the end. Safe here because nothing merges across these rows and the total row below
    // derives its range from wasteBags.length rather than reading back the last row.
    const YIELD_EVERY_ROWS = 1000;
    for (let idx = 0; idx < wasteBags.length; idx++) {
      const item = wasteBags[idx];
      const row = ws3.addRow({
        no: idx + 1,
        qrCode: item.qrCode,
        wasteCode: item.wasteCode || '-',
        wasteTypeName: item.wasteTypeName,
        wasteGroupName: item.wasteGroupName,
        wasteCharacteristicsName: item.wasteCharacteristicsName,
        wasteSource: item.wasteSource,
        transporterName: item.transporterName || '-',
        thirdPartyName: item.thirdPartyName || '-',
        checkInDate: toExcelDate(item.checkInDate),
        storageMax: item.storageMax != null ? Number(item.storageMax) : '-',
        weightInKgs: item.weightInKgs != null ? Number(item.weightInKgs) : 0,
        firstName: item.firstName || '-',
        wasteStatus: item.wasteStatus,
      });
      applySharedColumnStyles(row, lastCol3, sharedStyles3);
      row.commit();

      // Yield periodically: the loop is otherwise one long synchronous block, so the archiver
      // could never compress and flush what has been committed, and nothing would reach the
      // client until the very end — which is exactly the stall this streaming rewrite exists
      // to avoid.
      if ((idx + 1) % YIELD_EVERY_ROWS === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }

    const firstDataRow3 = headerRow3.number + 1;
    const lastDataRow3 = wasteBags.length
      ? headerRow3.number + wasteBags.length
      : headerRow3.number;
    const totalRow3 = ws3.addRow([]);
    const tr3 = totalRow3.number;
    ws3.getCell(tr3, 1).value = 'TOTAL';
    ws3.getCell(tr3, 1).font = { bold: true };
    ws3.getCell(tr3, 1).alignment = { horizontal: 'left', vertical: 'middle' };
    const ci = colIndexByKey('weightInKgs');
    const sumCell3 = ws3.getCell(tr3, ci);
    if (wasteBags.length) {
      const letter = toColLetter(ci);
      sumCell3.value = { formula: `SUM(${letter}${firstDataRow3}:${letter}${lastDataRow3})` };
    } else sumCell3.value = 0;
    sumCell3.numFmt = '#,##0.00';
    sumCell3.font = { bold: true };
    sumCell3.alignment = { horizontal: 'right', vertical: 'middle' };
    for (let c = 1; c <= lastCol3; c++) ws3.getCell(tr3, c).border = borderThin;

    ws3.commit();

    // ------------------ Output ------------------
    // Finishes the archive and, via the pipe, ends the response stream.
    await workbook.commit();
    console.timeEnd('stream workbook');
  }

  async fetchWasteCharacteristicsSummary(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<any[]> {
    const replacements: Record<string, any> = {};
    const whereSQL = buildWhereWithDate(
      'a',
      startDate,
      endDate,
      { provinceId, regencyId, healthcareFacilityId },
      replacements,
    );

    const sql = `
            WITH date_range AS (
            SELECT DATEDIFF(:endDate, :startDate) + 1 AS days_count
            )
            SELECT
              wt.name AS wasteTypeName,
              wg.name AS wasteGroupName,
              wh.name AS wasteCharacteristicsName,
	            a.waste_status AS wasteStatus,
              COUNT(a.id) AS totalWasteBag,
              SUM(a.weight_in_kgs) AS totalWeightInKgs,
              ROUND(SUM(a.weight_in_kgs) / dr.days_count, 2) AS avgWeightPerDay,
              CEIL(COUNT(a.id) / dr.days_count) AS avgWasteBagPerDay,
              a.healthcare_facility_name AS healthcareFacilityName
            FROM waste_bag a
            JOIN waste_classification wc ON wc.id = a.waste_classification_id
            JOIN waste_hierarchy wh ON wh.id = wc.waste_characteristics_id
            JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
            JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
            CROSS JOIN date_range dr
            ${whereSQL}
            AND a.deleted_at IS NULL
            AND wc.deleted_at IS NULL
            AND wh.deleted_at IS NULL
            AND wg.deleted_at IS NULL
            AND wt.deleted_at IS NULL
            GROUP BY a.healthcare_facility_name, wc.waste_characteristics_id, a.waste_status
            ORDER BY a.healthcare_facility_name DESC, wt.name, wg.name, wh.name
        `;

    console.log(sql)
    console.log(replacements)
    console.time('fetch waste characteristics summary')
    const rows = await sequelize.query(sql, {
      replacements,
      type: QueryTypes.SELECT,
    });
    console.timeEnd('fetch waste characteristics summary')

    return rows as any[];
  }

  async fetchWasteRecordCharacteristicsSummary(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<any[]> {
    const replacements: Record<string, any> = {};
    const whereSQL = buildWhereWithDate(
      'a',
      startDate,
      endDate,
      { provinceId, regencyId, healthcareFacilityId },
      replacements,
    );

    const sql = `
            WITH date_range AS (
            SELECT DATEDIFF(:endDate, :startDate) + 1 AS days_count
            )
            SELECT
            wt.name AS wasteTypeName,
            wg.name AS wasteGroupName,
            wh.name AS wasteCharacteristicsName,
            COUNT(a.id) AS totalWasteBag,
            SUM(a.weight_in_kgs) AS totalWeightInKgs,
            ROUND(SUM(a.weight_in_kgs) / dr.days_count, 2) AS avgWeightPerDay,
            CEIL(COUNT(a.id) / dr.days_count) AS avgWasteBagPerDay,
            a.healthcare_facility_name AS healthcareFacilityName
            FROM waste_bag_record a
            JOIN waste_classification wc ON wc.id = a.waste_classification_id
            JOIN waste_hierarchy wh ON wh.id = wc.waste_characteristics_id
            JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
            JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
            CROSS JOIN date_range dr
            ${whereSQL}
            AND a.deleted_at IS NULL
            AND wc.deleted_at IS NULL
            AND wh.deleted_at IS NULL
            AND wg.deleted_at IS NULL
            AND wt.deleted_at IS NULL
            GROUP BY wc.waste_characteristics_id, wt.name, wg.name, wh.name
            ORDER BY wh.name
        `;

    const rows = await sequelize.query(sql, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return rows as any[];
  }

  async fetchWasteSourceSummary(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<any[]> {
    const { caseWasteSourceName, caseSourceType } = buildWasteSourceLabelSQL('in');
    const replacements: Record<string, any> = {
      startDate: `${startDate} 00:00:00`,
      endDate: `${endDate} 23:59:59`,
    };
    const andSQL = buildAndClause(
      'wb',
      { provinceId, regencyId, healthcareFacilityId },
      replacements,
    );

    const sql = `
            SELECT
            ${caseWasteSourceName},
            ${caseSourceType},
            COUNT(wb.id) AS totalWasteBag,
            SUM(wb.weight_in_kgs) AS totalWeightInKgs,
            wb.healthcare_facility_name AS healthcareFacilityName
            FROM waste_bag wb
            JOIN waste_source ws ON ws.id = wb.waste_source_id
            WHERE wb.created_at BETWEEN CONVERT_TZ(:startDate, '+07:00', '+00:00') AND CONVERT_TZ(:endDate, '+07:00', '+00:00')
            AND wb.deleted_at IS NULL
            AND ws.deleted_at IS NULL
            ${andSQL}
            GROUP BY wb.waste_source_id, ws.source_type
            ORDER BY ws.source_type
        `;

    console.time('fetch waste source summary')
    const rows = await sequelize.query(sql, {
      replacements,
      type: QueryTypes.SELECT,
    });
    console.timeEnd('fetch waste source summary')

    return rows as any[];
  }

  // Split from a single 9-table join into: one indexable single-table scan on `waste_bag`,
  // plus small PK-scoped lookups against the (much smaller) reference tables it used to join,
  // merged here in JS. Mirrors the original query's exact filtering/exclusion semantics:
  // - INNER JOINs (waste_source, waste_classification + its hierarchy) => row dropped if missing.
  // - LEFT JOIN + `(x.id IS NULL OR x.deleted_at IS NULL)` guards => row dropped only if a
  //   match exists AND is soft-deleted; a genuinely absent match keeps the row with nulls.
  // - waste_transportation_external_group's LEFT JOIN also requires transportation_status =
  //   'IN_TRANSIT' in its ON clause, so a status mismatch is "no match" (row kept, nulled),
  //   not an exclusion.
  async fetchWasteBags(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    search?: string,
    wasteTypeId?: number,
    wasteGroupId?: number,
    wasteCharacteristicsId?: number,
  ): Promise<any[]> {
    console.time('fetch waste bags');

    const baseReplacements: Record<string, any> = {
      startDate: `${startDate} 00:00:00`,
      endDate: `${endDate} 23:59:59`,
    };

    const baseWhere: string[] = [
      `wb.created_at BETWEEN CONVERT_TZ(:startDate, '+07:00', '+00:00') AND CONVERT_TZ(:endDate, '+07:00', '+00:00')`,
      'wb.deleted_at IS NULL',
    ];

    if (provinceId) {
      baseWhere.push('wb.province_id = :provinceId');
      baseReplacements.provinceId = provinceId;
    }
    if (regencyId) {
      baseWhere.push('wb.regency_id = :regencyId');
      baseReplacements.regencyId = regencyId;
    }
    if (healthcareFacilityId) {
      baseWhere.push('wb.healthcare_facility_id = :healthcareFacilityId');
      baseReplacements.healthcareFacilityId = healthcareFacilityId;
    }
    if (search) {
      baseWhere.push('wb.waste_bag_qr_code_id LIKE :search');
      baseReplacements.search = `%${search}%`;
    }

    // wasteTypeId/wasteGroupId/wasteCharacteristicsId filter waste_classification columns, not
    // waste_bag columns — resolve to matching classification ids up front so the base query
    // below stays a single-table scan on waste_bag.
    if (wasteTypeId || wasteGroupId || wasteCharacteristicsId) {
      const classFilterWhere: string[] = ['deleted_at IS NULL'];
      const classFilterReplacements: Record<string, any> = {};
      if (wasteTypeId) {
        classFilterWhere.push('waste_type_id = :wasteTypeId');
        classFilterReplacements.wasteTypeId = wasteTypeId;
      }
      if (wasteGroupId) {
        classFilterWhere.push('waste_group_id = :wasteGroupId');
        classFilterReplacements.wasteGroupId = wasteGroupId;
      }
      if (wasteCharacteristicsId) {
        classFilterWhere.push('waste_characteristics_id = :wasteCharacteristicsId');
        classFilterReplacements.wasteCharacteristicsId = wasteCharacteristicsId;
      }
      const matchedClassifications = (await sequelize.query(
        `SELECT id FROM waste_classification WHERE ${classFilterWhere.join(' AND ')}`,
        { replacements: classFilterReplacements, type: QueryTypes.SELECT },
      )) as { id: number }[];

      if (!matchedClassifications.length) {
        console.timeEnd('fetch waste bags');
        return [];
      }
      baseWhere.push('wb.waste_classification_id IN (:filterClassificationIds)');
      baseReplacements.filterClassificationIds = matchedClassifications.map((r) => r.id);
    }

    const baseSql = `
      SELECT
        wb.id AS id,
        CONVERT_TZ(wb.created_at, '+00:00', '+07:00') AS createdAt,
        wb.waste_bag_qr_code_id AS qrCode,
        wb.weight_in_kgs AS weightInKgs,
        wb.actual_storage_end_timestamp AS actualStorageEndDatetime,
        wb.healthcare_facility_id AS healthcareFacilityId,
        wb.waste_source_id AS wasteSourceId,
        wb.waste_classification_id AS wasteClassificationId,
        wb.transporter_id AS transporterId,
        wb.third_party_id AS thirdPartyId,
        wb.waste_status AS wasteStatusRaw,
        wb.waste_status_updated_at AS wasteStatusUpdatedAt,
        wb.waste_treatment_group_id AS wasteTreatmentGroupId,
        wb.waste_transportation_external_group_id AS wasteTransportationExternalGroupId,
        wb.waste_treatment_external_group_id AS wasteTreatmentExternalGroupId,
        wb.manifest_doc_number AS manifestDocNumber,
        wb.province_name AS provinceName,
        wb.regency_name AS regencyName,
        wb.healthcare_facility_name AS healthcareFacilityName,
        wb.transporter_name AS transporterName,
        wb.third_party_name AS thirdPartyName,
        wb.district_name AS districtName,
        wb.created_by AS createdBy
      FROM waste_bag wb
      WHERE ${baseWhere.join(' AND ')}
      ORDER BY wb.created_at ASC
    `;

    const baseRows = (await sequelize.query(baseSql, {
      replacements: baseReplacements,
      type: QueryTypes.SELECT,
    })) as any[];

    if (!baseRows.length) {
      console.timeEnd('fetch waste bags');
      return [];
    }

    const uniqueValues = (values: any[]): any[] =>
      Array.from(new Set(values.filter((v) => v !== null && v !== undefined)));

    const sourceIds = uniqueValues(baseRows.map((r) => r.wasteSourceId));
    const classificationIds = uniqueValues(baseRows.map((r) => r.wasteClassificationId));
    const treatmentGroupIds = uniqueValues(baseRows.map((r) => r.wasteTreatmentGroupId));
    const transportExtGroupIds = uniqueValues(
      baseRows.map((r) => r.wasteTransportationExternalGroupId),
    );
    const treatmentExtGroupIds = uniqueValues(
      baseRows.map((r) => r.wasteTreatmentExternalGroupId),
    );
    const createdByIds = uniqueValues(baseRows.map((r) => r.createdBy));

    const [
      sourceRows,
      classificationRows,
      treatmentGroupRows,
      transportExtGroupRows,
      treatmentExtGroupRows,
      partnershipRows,
      userRows,
    ] = (await Promise.all([
      sourceIds.length
        ? sequelize.query(
            `SELECT id, source_type AS sourceType, internal_source_name AS internalSourceName,
                    internal_treatment_name AS internalTreatmentName,
                    external_healthcare_facility_name AS externalHealthcareFacilityName
             FROM waste_source
             WHERE id IN (:ids) AND deleted_at IS NULL`,
            { replacements: { ids: sourceIds }, type: QueryTypes.SELECT },
          )
        : [],
      classificationIds.length
        ? sequelize.query(
            `SELECT
               wcx.id AS id,
               wcx.waste_code AS wasteCode,
               wcx.disposal_method AS disposalMethod,
               wcx.cold_storage_max_hours AS coldStorageMaxHours,
               wcx.temp_storage_max_hours AS tempStorageMaxHours,
               wc.name AS wasteCharacteristicsName,
               wc.name_en AS wasteCharacteristicsNameEn,
               wt.name AS wasteTypeName,
               wt.name_en AS wasteTypeNameEn,
               wgh.name AS wasteGroupName,
               wgh.name_en AS wasteGroupNameEn
             FROM waste_classification wcx
             JOIN waste_hierarchy wc ON wc.id = wcx.waste_characteristics_id AND wc.deleted_at IS NULL
             JOIN waste_hierarchy wt ON wt.id = wcx.waste_type_id AND wt.deleted_at IS NULL
             JOIN waste_hierarchy wgh ON wgh.id = wcx.waste_group_id AND wgh.deleted_at IS NULL
             WHERE wcx.id IN (:ids) AND wcx.deleted_at IS NULL`,
            { replacements: { ids: classificationIds }, type: QueryTypes.SELECT },
          )
        : [],
      treatmentGroupIds.length
        ? sequelize.query(
            `SELECT id, group_id AS groupId, deleted_at AS deletedAt
             FROM waste_treatment_group WHERE id IN (:ids)`,
            { replacements: { ids: treatmentGroupIds }, type: QueryTypes.SELECT },
          )
        : [],
      transportExtGroupIds.length
        ? sequelize.query(
            `SELECT id, group_id AS groupId, transportation_status AS transportationStatus,
                    deleted_at AS deletedAt,
                    CONVERT_TZ(updated_at, '+00:00', '+07:00') AS updatedAt
             FROM waste_transportation_external_group WHERE id IN (:ids)`,
            { replacements: { ids: transportExtGroupIds }, type: QueryTypes.SELECT },
          )
        : [],
      treatmentExtGroupIds.length
        ? sequelize.query(
            `SELECT id, deleted_at AS deletedAt
             FROM waste_treatment_external_group WHERE id IN (:ids)`,
            { replacements: { ids: treatmentExtGroupIds }, type: QueryTypes.SELECT },
          )
        : [],
      classificationIds.length
        ? sequelize.query(
            `SELECT id AS partnershipId, provider_id AS providerId,
                    waste_classification_id AS wasteClassificationId,
                    consumer_id AS consumerId, provider_type AS providerType
             FROM partnership
             WHERE waste_classification_id IN (:ids)
               AND transporter_id IS NULL
               AND partnership_status = 'ACTIVE'
               AND deleted_at IS NULL`,
            { replacements: { ids: classificationIds }, type: QueryTypes.SELECT },
          )
        : [],
      createdByIds.length
        ? sequelize.query(
            `SELECT user_uuid AS userUuid, firstname AS firstName, deleted_at AS deletedAt
             FROM users WHERE user_uuid IN (:ids)`,
            { replacements: { ids: createdByIds }, type: QueryTypes.SELECT },
          )
        : [],
    ])) as any[][];

    const sourceById = new Map(sourceRows.map((r) => [r.id, r]));
    const classificationById = new Map(classificationRows.map((r) => [r.id, r]));
    const treatmentGroupById = new Map(treatmentGroupRows.map((r) => [r.id, r]));
    const transportExtGroupById = new Map(transportExtGroupRows.map((r) => [r.id, r]));
    const treatmentExtGroupById = new Map(treatmentExtGroupRows.map((r) => [r.id, r]));
    const userByUuid = new Map(userRows.map((r) => [r.userUuid, r]));
    // `partnership` has no UNIQUE constraint beyond its own id, so more than one live ACTIVE row
    // can share the same (provider, classification, consumer) combination. Emitting one sheet row
    // per match duplicated the waste bag; keep only the newest match instead, which is what
    // ReportWasteBagRepositoryImpl.getAllTransactionWasteBagRaw does (MAX(id) per triple) so the
    // sheet and the /waste/transactions response agree row-for-row.
    const partnershipByKey = new Map<string, any>();
    for (const r of partnershipRows) {
      const key = `${r.providerId}|${r.wasteClassificationId}|${r.consumerId}`;
      const current = partnershipByKey.get(key);
      if (!current || Number(r.partnershipId) > Number(current.partnershipId)) {
        partnershipByKey.set(key, r);
      }
    }
    const roundHoursToDays = (hours: number | null | undefined) =>
      hours === null || hours === undefined ? null : Math.round(hours / 24);

    const result: any[] = [];

    for (const row of baseRows) {
      const source = sourceById.get(row.wasteSourceId);
      const classification = classificationById.get(row.wasteClassificationId);
      if (!source || !classification) continue;

      const treatmentGroup =
        row.wasteTreatmentGroupId !== null ? treatmentGroupById.get(row.wasteTreatmentGroupId) : undefined;
      if (treatmentGroup && treatmentGroup.deletedAt) continue;

      const treatmentExtGroup =
        row.wasteTreatmentExternalGroupId !== null
          ? treatmentExtGroupById.get(row.wasteTreatmentExternalGroupId)
          : undefined;
      if (treatmentExtGroup && treatmentExtGroup.deletedAt) continue;

      const transportExtGroupCandidate =
        row.wasteTransportationExternalGroupId !== null
          ? transportExtGroupById.get(row.wasteTransportationExternalGroupId)
          : undefined;
      const transportExtGroupMatched =
        transportExtGroupCandidate?.transportationStatus === 'IN_TRANSIT'
          ? transportExtGroupCandidate
          : undefined;
      if (transportExtGroupMatched && transportExtGroupMatched.deletedAt) continue;

      const user = row.createdBy !== null ? userByUuid.get(row.createdBy) : undefined;
      if (user && user.deletedAt) continue;

      // Exactly one row per waste bag. No live ACTIVE partnership (none at all, or every match
      // soft-deleted) -> the bag is still exported, with no treatment.
      const matchedPartnership = partnershipByKey.get(
        `${row.transporterId}|${row.wasteClassificationId}|${row.healthcareFacilityId}`,
      );
      const providerType = matchedPartnership ? matchedPartnership.providerType : null;

      const wasteSource =
        source.sourceType === 'INTERNAL'
          ? source.internalSourceName
          : source.sourceType === 'INTERNAL_TREATMENT'
            ? source.internalTreatmentName
            : source.externalHealthcareFacilityName;

      const storageMax =
        row.wasteStatusRaw === 'IN_COLD_STORAGE'
          ? roundHoursToDays(classification.coldStorageMaxHours)
          : roundHoursToDays(classification.tempStorageMaxHours);

      const wasteGroupNumber =
        row.wasteTreatmentGroupId !== null && row.wasteTransportationExternalGroupId === null
          ? (treatmentGroup ? treatmentGroup.groupId : null)
          : (transportExtGroupMatched ? transportExtGroupMatched.groupId : null);

      result.push({
        id: row.id,
        createdAt: row.createdAt,
        wasteCode: classification.wasteCode,
        qrCode: row.qrCode,
        wasteCharacteristicsName: classification.wasteCharacteristicsName,
        wasteStatus: resolveWasteStatusLabel(row.wasteStatusRaw, providerType),
        weightInKgs: row.weightInKgs,
        actualStorageEndDatetime: row.actualStorageEndDatetime,
        healthcareFacilityId: row.healthcareFacilityId,
        wasteSourceId: row.wasteSourceId,
        wasteClassificationId: row.wasteClassificationId,
        transporterId: row.transporterId,
        thirdPartyId: row.thirdPartyId,
        wasteTypeName: classification.wasteTypeName,
        wasteGroupName: classification.wasteGroupName,
        wasteStatusUpdatedAt: row.wasteStatusUpdatedAt,
        wasteSource,
        wasteTreatment: providerType,
        storageMax,
        wasteGroupNumber,
        checkInDate: row.createdAt,
        checkOutDate: transportExtGroupMatched ? transportExtGroupMatched.updatedAt : null,
        manifestDocNumber: row.manifestDocNumber,
        provinceName: row.provinceName,
        regencyName: row.regencyName,
        healthcareFacilityName: row.healthcareFacilityName,
        transporterName: row.transporterName,
        thirdPartyName: row.thirdPartyName,
        districtName: row.districtName,
        disposalMethod: classification.disposalMethod,
        wasteCharacteristicsNameEn: classification.wasteCharacteristicsNameEn,
        wasteTypeNameEn: classification.wasteTypeNameEn,
        wasteGroupNameEn: classification.wasteGroupNameEn,
        firstName: user ? user.firstName : null,
      });
    }

    console.timeEnd('fetch waste bags');
    return result;
  }
}

type CellValueKind = 'null' | 'date' | 'number' | 'string';

const CELL_VALUE_KINDS: CellValueKind[] = ['null', 'date', 'number', 'string'];

function cellValueKind(value: unknown): CellValueKind {
  if (value === null || value === undefined) return 'null';
  if (value instanceof Date) return 'date';
  if (typeof value === 'number') return 'number';
  return 'string';
}

// exceljs interns cell styles by object *identity* (a WeakMap in styles-xform), and normally hands
// every cell its own merged style object — so serialising N cells renders N border/xf XML strings
// and hashes them. Giving every cell in a column the same object collapses that to one render per
// distinct style, which is the difference between minutes and seconds on a large export.
//
// Split per value kind as well: that identity cache ignores the cell-type argument that decides
// numFmtId for styles carrying no explicit numFmt, so a text cell and a numeric cell sharing one
// object would let whichever serialises first pick the format for both.
//
// The returned objects are shared by many cells — never mutate them. Rows needing their own look
// (header, total) set styles on their own cell objects, which is unaffected by this.
function buildSharedColumnStyles(
  columnCount: number,
  styleFor: (colNumber: number) => Partial<Excel.Style>,
): Record<CellValueKind, Partial<Excel.Style>>[] {
  const perColumn: Record<CellValueKind, Partial<Excel.Style>>[] = [];
  for (let colNumber = 1; colNumber <= columnCount; colNumber++) {
    const base = styleFor(colNumber);
    const perKind = {} as Record<CellValueKind, Partial<Excel.Style>>;
    for (const kind of CELL_VALUE_KINDS) perKind[kind] = { ...base };
    perColumn[colNumber - 1] = perKind;
  }
  return perColumn;
}

// getCell (rather than eachCell) so blank values still materialise a bordered cell, matching what
// the previous per-cell styling produced.
function applySharedColumnStyles(
  row: Excel.Row,
  columnCount: number,
  sharedStyles: Record<CellValueKind, Partial<Excel.Style>>[],
): void {
  for (let colNumber = 1; colNumber <= columnCount; colNumber++) {
    const cell = row.getCell(colNumber);
    cell.style = sharedStyles[colNumber - 1][cellValueKind(cell.value)];
  }
}

// JS port of the SQL CASE previously inlined via WASTE_STATUS_LABEL.id (domain/entities/WasteBag.ts),
// used by fetchWasteBags now that the partnership lookup happens outside the main query.
function resolvePartnershipProviderLabel(providerType: string | null): string {
  switch (providerType) {
    case 'TRANSPORTER_RECYCLER':
      return 'Pemanfaat';
    case 'TRANSPORTER_LANDFILL':
      return 'Penimbus';
    case 'TRANSPORTER_TREATMENT':
      return 'Pengolah';
    default:
      return providerType ?? '-';
  }
}

function resolveWasteStatusLabel(wasteStatus: string, providerType: string | null): string {
  switch (wasteStatus) {
    case 'IN_TEMPORARY_STORAGE':
      return 'Tersimpan';
    case 'IN_COLD_STORAGE':
      return 'Penyimpanan Dingin';
    case 'INTERNAL_LANDFILLED':
      return 'Ditimbus Internal';
    case 'INCINERATED':
      return 'Diolah Insinerasi Internal';
    case 'INCINERATION_IN_PROCESS':
      return 'Dalam Proses Insinerasi';
    case 'STERILISED':
      return 'Diolah Autoklaf Internal';
    case 'STERILIZATION_IN_PROCESS':
      return 'Sterilisasi / Disinfeksi';
    case 'READY_FOR_TRANSPORT':
      return 'Siap Diangkut';
    case 'TRANSPORTATION_REQUEST_CREATED':
      return 'Diserahkan ke Pengangkut';
    case 'IN_TRANSIT':
      return 'Diangkut';
    case 'HANDOVER_TO_TREATMENT':
      return `Diserahkan ke ${resolvePartnershipProviderLabel(providerType)}`;
    case 'READY_FOR_TREATMENT':
      return `Diterima ${resolvePartnershipProviderLabel(providerType)}`;
    case 'RECYCLED':
      return providerType === 'TRANSPORTER_TREATMENT' ? 'Residu' : 'Diterima Pemanfaat';
    case 'LANDFILLED':
      return providerType === 'TRANSPORTER_TREATMENT' ? 'Residu' : 'Ditimbus';
    case 'COLLECTED':
      return 'Pengangkutan Khusus';
    case 'DISPOSED':
      return 'Pembuangan Sampah';
    default:
      return wasteStatus;
  }
}

function buildWhereWithDate(
  alias: string,
  startDate: string,
  endDate: string,
  filters: Filters,
  replacements: Record<string, any>,
): string {
  const conds: string[] = [
    `${alias}.created_at BETWEEN CONVERT_TZ(:startDate, '+07:00', '+00:00') AND CONVERT_TZ(:endDate, '+07:00', '+00:00')`,
  ];
  replacements.startDate = `${startDate} 00:00:00`;
  replacements.endDate = `${endDate} 23:59:59`;

  if (filters.provinceId) {
    conds.push(`${alias}.province_id = :provinceId`);
    replacements.provinceId = filters.provinceId;
  }
  if (filters.regencyId) {
    conds.push(`${alias}.regency_id = :regencyId`);
    replacements.regencyId = filters.regencyId;
  }
  if (filters.healthcareFacilityId) {
    conds.push(`${alias}.healthcare_facility_id = :healthcareFacilityId`);
    replacements.healthcareFacilityId = filters.healthcareFacilityId;
  }
  return `WHERE ${conds.join(' AND ')}`;
}

function buildAndClause(
  alias: string,
  filters: Filters,
  replacements: Record<string, any>,
): string {
  const conds: string[] = [];
  if (filters.provinceId) {
    conds.push(`${alias}.province_id = :provinceId`);
    replacements.provinceId = filters.provinceId;
  }
  if (filters.regencyId) {
    conds.push(`${alias}.regency_id = :regencyId`);
    replacements.regencyId = filters.regencyId;
  }
  if (filters.healthcareFacilityId) {
    conds.push(`${alias}.healthcare_facility_id = :healthcareFacilityId`);
    replacements.healthcareFacilityId = filters.healthcareFacilityId;
  }
  return conds.length ? `AND ${conds.join(' AND ')}` : '';
}

type Filters = {
  provinceId?: number;
  regencyId?: number;
  healthcareFacilityId?: number;
};
