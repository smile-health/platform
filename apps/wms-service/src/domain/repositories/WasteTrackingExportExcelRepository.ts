export default interface WasteTrackingExportExcelRepository {
  getWasteCharacteristicsSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer>;

  getWasteRecordCharacteristicsSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer>;

  getWasteSourceSummaryForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer>;

  // Writes the workbook into `output` as it is built instead of returning a buffer, for the same
  // reason as exportWasteTrackingAllSheetsExcel below: this export can run for minutes, and
  // streaming keeps time-to-first-byte low enough to stay under Cloudflare's origin timeout.
  // Resolves once the whole workbook has been written.
  getWasteBagExportForExcel(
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
  ): Promise<void>;

  getWasteGroupExportForExcel(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
  ): Promise<Buffer>;

  getWasteExternalForExport(
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    search?: string,
  ): Promise<Buffer>;

  // Writes the workbook into `output` as it is built instead of returning a buffer: this export
  // can run for minutes, and streaming keeps time-to-first-byte low enough to stay under
  // Cloudflare's origin timeout. Resolves once the whole workbook has been written.
  exportWasteTrackingAllSheetsExcel(
    output: NodeJS.WritableStream,
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    role?: string,
    type?: number,
  ): Promise<void>;
}
