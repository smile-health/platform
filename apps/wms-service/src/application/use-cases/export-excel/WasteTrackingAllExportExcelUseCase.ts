import WasteTrackingExportExcelRepository from '../../../domain/repositories/WasteTrackingExportExcelRepository';

export default class WasteTrackingAllExportExcelUseCase {
  constructor(private readonly repo: WasteTrackingExportExcelRepository) {}

  async execute(
    output: NodeJS.WritableStream,
    startDate: string,
    endDate: string,
    provinceId?: number,
    regencyId?: number,
    healthcareFacilityId?: number,
    role: string = 'admin',
    type: number = 1,
  ): Promise<void> {
    try {
      await this.repo.exportWasteTrackingAllSheetsExcel(
        output,
        startDate,
        endDate,
        provinceId,
        regencyId,
        healthcareFacilityId,
        role,
        type,
      );
    } catch (error) {
      console.error('Error retrieving setting:', error);
      throw new Error(error instanceof Error ? error.message : String(error));
    }
  }
}
