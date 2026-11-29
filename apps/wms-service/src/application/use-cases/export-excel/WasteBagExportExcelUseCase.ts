import WasteTrackingExportExcelRepository from '../../../domain/repositories/WasteTrackingExportExcelRepository';

export default class WasteBagExportExcelUseCase {
    constructor(private readonly repo: WasteTrackingExportExcelRepository) {}

    async execute(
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
        try {
            await this.repo.getWasteBagExportForExcel(
                output,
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
        } catch (error) {
            console.error('Error retrieving setting:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
