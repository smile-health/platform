import ExcelJS from 'exceljs';
import WasteBagMonitoringDashboardRepository from '../../../domain/repositories/WasteBagMonitoringDashboardRepository';

export type DashboardMonitoringFilters = {
    startDate?: string;
    endDate?: string;
    provinceId?: number;
    regencyId?: number;
    healthcareFacilityId?: number;
    tag?: string;
    wasteTypeId?: number;
    wasteGroupId?: number;
    wasteCharacteristicsId?: number;
    isBags?: boolean;
};

type Row = { label: string; value: number; labelType?: string };

type Section = { sheet: string; title: string; labelHeader: string; rows: Row[] };

const TEXT = {
    id: {
        group: ['Kelompok Limbah', 'Timbulan per Kelompok Limbah', 'Kelompok Limbah'],
        characteristics: ['Karakteristik Limbah', 'Timbulan per Karakteristik Limbah', 'Karakteristik Limbah'],
        monthly: ['Bulanan', 'Timbulan per Bulan', 'Bulan'],
        province: ['Provinsi', 'Timbulan per Provinsi', 'Provinsi'],
        regency: ['Kabupaten Kota', 'Timbulan per Kabupaten/Kota', 'Kabupaten/Kota'],
        type: 'Jenis',
        total: 'Total',
        bag: 'Kantong',
        weight: 'KG',
        period: 'Periode',
    },
    en: {
        group: ['Waste Group', 'Waste Bag by Waste Group', 'Waste Group'],
        characteristics: ['Waste Characteristics', 'Waste Bag by Waste Characteristics', 'Waste Characteristics'],
        monthly: ['Monthly', 'Waste Bag by Month', 'Month'],
        province: ['Province', 'Waste Bag by Province', 'Province'],
        regency: ['Regency City', 'Waste Bag by Regency/City', 'Regency/City'],
        type: 'Type',
        total: 'Total',
        bag: 'Bag',
        weight: 'KG',
        period: 'Period',
    },
} as const;

/**
 * Exports the WMS transaction monitoring dashboard (the same aggregates the
 * charts show, with the same filters) as one xlsx, one sheet per chart.
 */
export default class ExportDashboardMonitoringUseCase {
    constructor(private readonly repo: WasteBagMonitoringDashboardRepository) {}

    async execute(filters: DashboardMonitoringFilters, lang: string = 'id'): Promise<Buffer> {
        const f = filters;
        const args = [
            f.startDate,
            f.endDate,
            f.provinceId,
            f.regencyId,
            f.healthcareFacilityId,
            f.tag,
            f.wasteTypeId,
            f.wasteGroupId,
            f.wasteCharacteristicsId,
            f.isBags,
        ] as const;

        const [group, characteristics, monthly, province, regency] = await Promise.all([
            this.repo.getWasteGroupSummaryChart(...args, lang),
            this.repo.getWasteCharacteristicsSummaryChart(...args, lang),
            this.repo.getMonthlyWasteBagSummaryChart(...args),
            this.repo.getProvinceWasteBagSummaryChart(...args),
            this.repo.getRegencyWasteBagSummaryChart(...args),
        ]);

        const t = lang === 'en' ? TEXT.en : TEXT.id;
        const section = (key: 'group' | 'characteristics' | 'monthly' | 'province' | 'regency', rows: Row[]) => ({
            sheet: t[key][0],
            title: t[key][1],
            labelHeader: t[key][2],
            rows: rows ?? [],
        });

        return buildWorkbook(
            [
                section('group', group?.data ?? []),
                section('characteristics', characteristics),
                section('monthly', monthly),
                section('province', province),
                section('regency', regency),
            ],
            {
                unit: f.isBags ? t.bag : t.weight,
                period: `${t.period}: ${f.startDate ?? '-'} - ${f.endDate ?? '-'}`,
                totalLabel: t.total,
                typeLabel: t.type,
            },
        );
    }
}

async function buildWorkbook(
    sections: Section[],
    labels: { unit: string; period: string; totalLabel: string; typeLabel: string },
): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'WMS';
    wb.created = new Date();

    for (const s of sections) {
        const withType = s.rows.some((r) => r.labelType);
        const headers = ['No', ...(withType ? [labels.typeLabel] : []), s.labelHeader, labels.unit];
        const lastCol = String.fromCharCode('A'.charCodeAt(0) + headers.length - 1);

        const ws = wb.addWorksheet(s.sheet, { views: [{ state: 'frozen', ySplit: 4 }] });
        ws.addRow([`${s.title} (${labels.unit})`]);
        ws.mergeCells(`A1:${lastCol}1`);
        ws.getCell('A1').font = { bold: true, size: 14 };
        ws.getCell('A1').alignment = { horizontal: 'center' };
        ws.addRow([labels.period]);
        ws.mergeCells(`A2:${lastCol}2`);
        ws.getCell('A2').alignment = { horizontal: 'center' };
        ws.addRow([]);

        const header = ws.addRow(headers);
        header.font = { bold: true };
        header.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
            cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
        });

        let total = 0;
        s.rows.forEach((r, i) => {
            const value = Number(r.value) || 0;
            total += value;
            ws.addRow([i + 1, ...(withType ? [r.labelType ?? ''] : []), r.label ?? '', value]);
        });
        const totalRow = ws.addRow(['', ...(withType ? [''] : []), labels.totalLabel, total]);
        totalRow.font = { bold: true };

        ws.getColumn(1).width = 6;
        for (let c = 2; c <= headers.length; c++) ws.getColumn(c).width = c === headers.length ? 16 : 40;
        ws.getColumn(headers.length).numFmt = '#,##0.##';
    }

    const buffer = await wb.xlsx.writeBuffer();
    return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer as ArrayBuffer);
}
